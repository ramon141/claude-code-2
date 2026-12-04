import {sinon} from '@loopback/testlab';
import {ChatSessionsController} from '../../../controllers/chat-sessions.controller';
import {ChatSessionRepository, ProjectRepository, PromptContextFileRepository, PromptRepository} from '../../../repositories';
import {SqliteDataSource} from '../../../datasources';

export interface ChatSessionsContext {
  controller: ChatSessionsController;
  chatSessionRepo: sinon.SinonStubbedInstance<ChatSessionRepository>;
  promptRepo: sinon.SinonStubbedInstance<PromptRepository>;
  projectRepo: sinon.SinonStubbedInstance<ProjectRepository>;
  contextFileRepo: sinon.SinonStubbedInstance<PromptContextFileRepository>;
  db: sinon.SinonStubbedInstance<SqliteDataSource>;
}

function buildContext(): ChatSessionsContext {
  const chatSessionRepo = sinon.createStubInstance(ChatSessionRepository);
  const promptRepo = sinon.createStubInstance(PromptRepository);
  const projectRepo = sinon.createStubInstance(ProjectRepository);
  const contextFileRepo = sinon.createStubInstance(PromptContextFileRepository);
  const db = sinon.createStubInstance(SqliteDataSource);
  db.execute.resolves([]);
  const controller = new ChatSessionsController(chatSessionRepo, promptRepo, projectRepo, contextFileRepo, db);
  return {controller, chatSessionRepo, promptRepo, projectRepo, contextFileRepo, db};
}

// Recria os stubs antes de cada teste; o objeto devolvido é sempre o mesmo.
export function useChatSessions(): ChatSessionsContext {
  const context = {} as ChatSessionsContext;
  beforeEach(() => {
    Object.assign(context, buildContext());
  });
  return context;
}
