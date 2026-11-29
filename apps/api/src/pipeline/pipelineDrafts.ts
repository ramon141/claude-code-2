import {ChatSession, Prompt} from '../models';
import {ChatSessionRepository, PromptRepository} from '../repositories';
import {NewChat, PipelineStep, PlannerProject, ResolvedPlan} from './pipeline.types';

const DRAFT_STATUS = 'draft';

export type DraftRepositories = {
  prompts: PromptRepository;
  chatSessions: ChatSessionRepository;
};

export function buildChat({chatName, projectId}: NewChat): ChatSession {
  return new ChatSession({chatName, projectId, sessionId: null, totalPrompts: 0, lastUsed: null, createdAt: new Date().toISOString()});
}

export function buildDraft(step: PipelineStep, workingDirectory: string, waitForPromptId: number | null): Prompt {
  return new Prompt({
    content: step.content,
    chatName: step.chatName,
    workingDirectory,
    waitForPromptId,
    useWaitResponse: step.useWaitResponse,
    status: DRAFT_STATUS,
    isSessionStart: false,
    retryCount: 0,
    output: '',
    createdAt: new Date().toISOString(),
  });
}

// Cria na ordem do plano: a dependência sempre já existe. Se algo falhar, desfaz tudo.
export async function createDrafts(
  repos: DraftRepositories,
  {steps, newChats}: ResolvedPlan,
  projects: PlannerProject[],
): Promise<number[]> {
  const chatIds: number[] = [];
  const idsByKey = new Map<string, number>();
  try {
    for (const chat of newChats) chatIds.push((await repos.chatSessions.create(buildChat(chat))).id);
    for (const step of steps) {
      const project = projects.find(p => p.projectId === step.projectId);
      const waitForPromptId = step.dependsOn ? idsByKey.get(step.dependsOn) ?? null : null;
      const created = await repos.prompts.create(buildDraft(step, project?.workingDirectory ?? '', waitForPromptId));
      idsByKey.set(step.key, created.id);
    }
  } catch (error) {
    await Promise.all([...idsByKey.values()].map(id => repos.prompts.deleteById(id)));
    await Promise.all(chatIds.map(id => repos.chatSessions.deleteById(id)));
    throw error;
  }
  return [...idsByKey.values()];
}
