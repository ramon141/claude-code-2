import fs from 'fs';
import {BindingScope, LifeCycleObserver, inject, injectable} from '@loopback/core';
import {repository} from '@loopback/repository';
import {getSqliteFilePath} from '../config/app-config';
import {
  ChatSessionRepository,
  ClaudeCodeApiKeyRepository,
  PromptRepository,
  QueueStateRepository,
} from '../repositories';
import {QueueManager} from '../queue/queueManager';
import {AutoChatTitler} from './auto-chat-titler';
import {PromptStatus, type QueuedPrompt} from '../queue/queue.models';
import type {ClaudeCredentials} from '../queue/IStorageRepository';
import type {PendingQuestion, QuestionReply} from '../queue/question.types';
import {LoopBackStorageRepository} from '../repositories/loopback-storage';
import {NOTIFICATION_SERVICE, NotificationService} from '../services/notification.service';
import {EVOLUTION_SERVICE, EvolutionService} from '../services/evolution.service';

const CLAUDE_COMMAND = process.env.CLAUDE_COMMAND ?? 'claude';
const TIMEOUT_SECONDS = Number(process.env.TIMEOUT ?? '3600');

export const QUEUE_SERVICE_KEY = 'lifeCycleObservers.QueueService';

@injectable({scope: BindingScope.SINGLETON})
export class QueueService implements LifeCycleObserver {
  private manager: QueueManager;
  private storage: LoopBackStorageRepository;

  constructor(
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @repository(QueueStateRepository) private queueStateRepo: QueueStateRepository,
    @repository(ClaudeCodeApiKeyRepository) private apiKeyRepo: ClaudeCodeApiKeyRepository,
    @inject(NOTIFICATION_SERVICE) private notifier: NotificationService,
    @inject(EVOLUTION_SERVICE) private evolutionService: EvolutionService,
  ) {
    this.storage = new LoopBackStorageRepository(
      promptRepo,
      chatSessionRepo,
      queueStateRepo,
      apiKeyRepo,
      notifier,
      evolutionService,
    );
    const titler = new AutoChatTitler({chatSessionRepo, promptRepo}, CLAUDE_COMMAND);
    this.manager = new QueueManager(this.storage, CLAUDE_COMMAND, TIMEOUT_SECONDS, titler);
  }

  async start(): Promise<void> {
    if (!fs.existsSync(getSqliteFilePath())) {
      console.log('[queue] modo setup — fila aguardando inicialização do banco');
      return;
    }
    void this.manager.start();
  }

  async stop(): Promise<void> {
    this.manager.stop();
  }

  triggerIteration(): void {
    void this.manager.triggerIteration();
  }

  renameChat(oldName: string, newName: string, persist: () => Promise<void>): Promise<void> {
    return this.manager.renameChat(oldName, newName, persist);
  }

  cancelExecution(promptId: string): void {
    this.manager.cancelExecution(promptId);
  }

  listPendingQuestions(): PendingQuestion[] {
    return this.manager.listPendingQuestions();
  }

  answerQuestion(promptId: string, questionId: string, reply: QuestionReply): boolean {
    return this.manager.answerQuestion(promptId, questionId, reply);
  }

  get isAwaitingStartupDecision(): boolean {
    return this.manager.isAwaitingStartupDecision;
  }

  listStartupPending(): Promise<QueuedPrompt[]> {
    return this.storage.listPrompts(PromptStatus.QUEUED);
  }

  resolveStartupDecision(run: boolean): Promise<void> {
    return this.manager.resolveStartupDecision(run);
  }

  getClaudeCredentials(): Promise<ClaudeCredentials> {
    return this.storage.getClaudeToken();
  }

  get isReady(): boolean {
    return this.manager.isReady;
  }
}
