import {Prompt, PromptStatus} from '../models';
import {ChatSessionRepository, ProjectRepository, PromptRepository} from '../repositories';
import {PlannerError} from './pipeline.types';
import {PipelineContext} from './pipelineEdit.types';

const DRAFT_STATUS: PromptStatus = 'draft';
const LOCKED_STATUSES: PromptStatus[] = ['queued', 'executing', 'rate_limited'];

export type ContextRepositories = {
  prompts: PromptRepository;
  chatSessions: ChatSessionRepository;
  projects: ProjectRepository;
};

function chatsOf(prompts: Prompt[]): Set<string> {
  return new Set(prompts.map(p => p.chatName ?? ''));
}

// Os projetos editáveis são os dos chats que já aparecem no pipeline.
export async function loadPipelineContext(repos: ContextRepositories): Promise<PipelineContext> {
  const open = await repos.prompts.find({
    where: {status: {inq: [DRAFT_STATUS, ...LOCKED_STATUSES]}},
    order: ['createdAt ASC', 'id ASC'],
  });
  const drafts = open.filter(p => p.status === DRAFT_STATUS);
  if (drafts.length === 0) throw new PlannerError('Não há rascunhos para editar');

  const sessions = await repos.chatSessions.find();
  const projectIdByChat = new Map(sessions.map(s => [s.chatName, s.projectId]));
  const usedChats = chatsOf(open);
  const projectIds = [...new Set(sessions.filter(s => usedChats.has(s.chatName)).map(s => s.projectId))];
  const projects = await repos.projects.find({where: {id: {inq: projectIds}}});

  return {
    drafts,
    locked: open.filter(p => p.status !== DRAFT_STATUS),
    allChatNames: sessions.map(s => s.chatName),
    projectIdByChat,
    projects: projects.map(project => ({
      projectId: project.id,
      projectName: project.name,
      workingDirectory: project.workDir,
      chatNames: sessions.filter(s => s.projectId === project.id).map(s => s.chatName),
    })),
  };
}
