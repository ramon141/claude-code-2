import {sinon} from '@loopback/testlab';
import {tmpdir} from 'os';
import {CreatePromptBody, PromptsController} from '../../../controllers/prompts.controller';
import {ChatSessionRepository, PromptContextFileRepository, PromptRepository} from '../../../repositories';
import {NotificationService} from '../../../services/notification.service';
import {EvolutionService} from '../../../services/evolution.service';
import {QueueService} from '../../../services/queue.service';
import {ClaudeModelsService} from '../../../services/claude-models.service';

export interface PromptsContext {
  controller: PromptsController;
  promptRepo: sinon.SinonStubbedInstance<PromptRepository>;
  contextFileRepo: sinon.SinonStubbedInstance<PromptContextFileRepository>;
  chatSessionRepo: sinon.SinonStubbedInstance<ChatSessionRepository>;
  notificationService: sinon.SinonStubbedInstance<NotificationService>;
  evolutionService: sinon.SinonStubbedInstance<EvolutionService>;
}

export const baseBody = (overrides: Partial<CreatePromptBody> = {}): CreatePromptBody =>
  ({
    content: 'Do something useful', workingDirectory: tmpdir(), priority: 0, maxRetries: 3,
    estimatedTokens: null, sessionId: null, chatName: null, ...overrides,
  } as Partial<CreatePromptBody>) as CreatePromptBody;

function buildContext(): PromptsContext {
  const promptRepo = sinon.createStubInstance(PromptRepository);
  const contextFileRepo = sinon.createStubInstance(PromptContextFileRepository);
  const chatSessionRepo = sinon.createStubInstance(ChatSessionRepository);
  const notificationService = sinon.createStubInstance(NotificationService);
  const evolutionService = sinon.createStubInstance(EvolutionService);
  const controller = new PromptsController(
    promptRepo, contextFileRepo, chatSessionRepo, notificationService, evolutionService,
    {triggerIteration: () => {}} as Partial<QueueService> as QueueService,
    {list: async () => []} as Partial<ClaudeModelsService> as ClaudeModelsService,
  );
  return {controller, promptRepo, contextFileRepo, chatSessionRepo, notificationService, evolutionService};
}

// Recria os stubs antes de cada teste; o objeto devolvido é sempre o mesmo.
export function usePrompts(): PromptsContext {
  const context = {} as PromptsContext;
  beforeEach(() => {
    Object.assign(context, buildContext());
  });
  return context;
}
