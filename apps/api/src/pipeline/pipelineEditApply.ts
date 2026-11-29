import {ChatSessionRepository, PromptContextFileRepository, PromptRepository} from '../repositories';
import {detachDependents} from './dependencies';
import {EditStep, PipelineContext, ResolvedEdit} from './pipelineEdit.types';
import {buildChat, buildDraft} from './pipelineDrafts';

export type ApplyRepositories = {
  prompts: PromptRepository;
  chatSessions: ChatSessionRepository;
  contextFiles: PromptContextFileRepository;
};

function workingDirectoryOf(step: EditStep, {projects}: PipelineContext): string {
  return projects.find(p => p.projectId === step.projectId)?.workingDirectory ?? '';
}

// createdAt define a ordem da fila: é regravado em sequência para todos os rascunhos.
async function writeSteps(repos: ApplyRepositories, steps: EditStep[], context: PipelineContext): Promise<void> {
  const idsByKey = new Map<string, number>(context.locked.map(p => [String(p.id), p.id]));
  const base = Date.now();
  for (const [index, step] of steps.entries()) {
    const current = context.drafts.find(d => d.id === step.id);
    const waitForPromptId = step.dependsOn ? idsByKey.get(step.dependsOn) ?? null : null;
    const workingDirectory = current?.chatName === step.chatName ? current.workingDirectory : workingDirectoryOf(step, context);
    const data = {
      content: step.content ?? current?.content ?? '',
      chatName: step.chatName,
      workingDirectory,
      waitForPromptId,
      useWaitResponse: step.useWaitResponse,
      createdAt: new Date(base + index).toISOString(),
    };
    if (current) {
      await repos.prompts.updateById(current.id, data);
      idsByKey.set(step.key, current.id);
    } else {
      const draft = buildDraft({...step, content: data.content}, workingDirectory, waitForPromptId);
      draft.createdAt = data.createdAt;
      idsByKey.set(step.key, (await repos.prompts.create(draft)).id);
    }
  }
}

async function removeDrafts(repos: ApplyRepositories, edit: ResolvedEdit, context: PipelineContext): Promise<void> {
  const removed = context.drafts.filter(d => !edit.steps.some(s => s.id === d.id));
  for (const draft of removed) {
    // Relê: a dependência pode ter mudado na escrita dos passos.
    await detachDependents(repos.prompts, await repos.prompts.findById(draft.id));
    await repos.contextFiles.deleteAll({promptId: draft.id});
    await repos.prompts.deleteById(draft.id);
  }
}

export async function applyEdit(repos: ApplyRepositories, edit: ResolvedEdit, context: PipelineContext): Promise<void> {
  for (const chat of edit.newChats) await repos.chatSessions.create(buildChat(chat));
  await writeSteps(repos, edit.steps, context);
  await removeDrafts(repos, edit, context);
}
