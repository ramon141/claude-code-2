import type {ChildProcess} from 'child_process';
import {createLiveOutput} from './liveOutput';
import {QueuedPrompt, PromptStatus, ExecutionResult} from './queue.models';
import {ClaudeCredentials, IStorageRepository} from './IStorageRepository';
import {snapshotWorkingTree} from './gitDiff';
import {resolveSessionId} from './sessionResolver';
import {runInFork} from './workerRunner';
import type {QuestionMessage} from './workerQuestions';
import {ExecutionResultHandler} from './executionResultHandler';
import {QuestionRegistry} from './questionRegistry';
import type {PendingQuestion, QuestionReply} from './question.types';
import {moveQueuedToDraft, recoverStartupQueue} from './startupRecovery';
import type {ChatTitler} from './chatTitler.types';
import {ChatGate} from './chatGate';

const CHAT_INITIAL_PRIORITY = -1;
const CONTENT_PREVIEW_LENGTH = 50;
const RATE_LIMIT_SWEEP_INTERVAL_MS = 60_000;

export class QueueManager {
  private repository: IStorageRepository;
  private claudeCommand: string;
  private timeout: number;
  private processing = false;
  private rateLimitSweep: NodeJS.Timeout | null = null;
  private started = false;
  private awaitingStartupDecision = false;
  private activeWorkers = new Map<string, ChildProcess>();
  private questions = new QuestionRegistry();
  private chats = new ChatGate();
  private results: ExecutionResultHandler;

  constructor(repository: IStorageRepository, claudeCommand: string = 'claude', timeout: number = 3600, private titler?: ChatTitler) {
    this.repository = repository;
    this.claudeCommand = claudeCommand;
    this.timeout = timeout;
    this.results = new ExecutionResultHandler(repository, () => this.triggerIteration());
  }

  get isReady(): boolean {
    return this.started;
  }

  async start(): Promise<void> {
    console.log('[queue] Starting...');
    try {
      await this.repository.initialize();
      console.log('[queue] Connected to storage');
    } catch (e) {
      console.error(`[queue] Storage connection failed: ${e}`);
      return;
    }
    this.awaitingStartupDecision = (await recoverStartupQueue(this.repository)) > 0;
    this.started = true;
    await this.triggerIteration();
    this.startRateLimitSweep();
    console.log('[queue] Ready — waiting for events');
  }

  stop(): void {
    console.log('[queue] Stopping...');
    if (this.rateLimitSweep) clearInterval(this.rateLimitSweep);
    this.rateLimitSweep = null;
    void this.repository.disconnect();
  }

  // Varre periodicamente os prompts em RATE_LIMITED: os que já passaram do
  // resetTime voltam pra fila (ou falham se esgotaram retries). Garante que um
  // prompt travado por limite seja retomado sozinho assim que o limite reseta.
  private startRateLimitSweep(): void {
    this.rateLimitSweep = setInterval(() => {
      void this.requeueReadyRateLimited().catch(e => console.error('[queue] Rate-limit sweep error:', e));
    }, RATE_LIMIT_SWEEP_INTERVAL_MS);
    this.rateLimitSweep.unref();
  }

  private async requeueReadyRateLimited(): Promise<void> {
    const limited = await this.repository.listPrompts(PromptStatus.RATE_LIMITED);
    const ready = limited.filter(p => p.shouldExecuteNow());
    if (ready.length === 0) return;
    for (const prompt of ready) {
      if (prompt.canRetry()) {
        await this.repository.updatePromptStatus(prompt.id, PromptStatus.QUEUED, {});
        console.log(`↻ Prompt ${prompt.id} liberado do rate limit — re-enfileirado`);
      } else {
        await this.repository.updatePromptStatus(prompt.id, PromptStatus.FAILED, {});
        await this.repository.incrementCounter('failedCount');
        console.log(`✗ Prompt ${prompt.id} falhou — retries esgotados após rate limit`);
      }
    }
    void this.triggerIteration();
  }

  get isAwaitingStartupDecision(): boolean {
    return this.awaitingStartupDecision;
  }

  async resolveStartupDecision(run: boolean): Promise<void> {
    if (!this.awaitingStartupDecision) return;
    this.awaitingStartupDecision = false;
    if (run) await this.triggerIteration();
    else await moveQueuedToDraft(this.repository);
  }

  triggerIteration(): Promise<void> {
    if (this.processing || this.awaitingStartupDecision) return Promise.resolve();
    this.processing = true;
    return this.chats.exclusive(() => this.processQueueIteration())
      .catch(e => console.error('[queue] Iteration error:', e))
      .finally(() => {this.processing = false;});
  }

  private async isDependencyPending(prompt: QueuedPrompt): Promise<boolean> {
    if (!prompt.waitForPromptId) return false;
    const status = await this.repository.getPromptStatus(prompt.waitForPromptId);
    return status !== PromptStatus.COMPLETED;
  }

  private async injectDependencyOutput(prompt: QueuedPrompt): Promise<void> {
    if (!prompt.waitForPromptId || !prompt.useWaitResponse) return;
    const output = await this.repository.getPromptOutput(prompt.waitForPromptId);
    if (!output) return;
    prompt.content = prompt.content.includes('{{resposta}}')
      ? prompt.content.replace(/\{\{resposta\}\}/g, output)
      : `${prompt.content}\n\n${output}`;
  }

  private async processQueueIteration(): Promise<void> {
    const busyChats = await this.getExecutingChatNames();
    const queued = this.sortByPriorityAndDate(await this.repository.listPrompts(PromptStatus.QUEUED));

    for (const next of queued) {
      if (next.chatName && busyChats.has(next.chatName)) continue;
      if (await this.isDependencyPending(next)) {
        if (next.chatName) busyChats.add(next.chatName);
        continue;
      }
      const prompt = await resolveSessionId(this.repository, next);
      if (!prompt) {
        if (next.chatName) busyChats.add(next.chatName);
        continue;
      }
      console.log(`[queue] Executing prompt ${prompt.id}: ${prompt.content.substring(0, CONTENT_PREVIEW_LENGTH)}...`);
      await this.markExecuting(prompt);
      if (prompt.chatName) busyChats.add(prompt.chatName);
      this.chats.track(prompt);
      void this.runPrompt(prompt)
        .catch(e => console.error(`[queue] Error running prompt ${prompt.id}:`, e))
        .finally(() => this.chats.release(prompt));
    }
  }

  private async markExecuting(prompt: QueuedPrompt): Promise<void> {
    await this.repository.updatePromptStatus(prompt.id, PromptStatus.EXECUTING, {
      lastExecuted: new Date(), isSessionStart: prompt.isSessionStart,
    });
  }

  private async cancelPendingChatPrompts(chatName: string, excludeId: string): Promise<void> {
    const queued = await this.repository.listPrompts(PromptStatus.QUEUED);
    const pending = queued.filter(p => p.chatName === chatName && p.id !== excludeId);
    for (const p of pending) {
      await this.repository.cancelPrompt(p.id);
      console.warn(`✗ Prompt ${p.id} cancelado — sessão do chat '${chatName}' não foi estabelecida.`);
    }
  }

  cancelExecution(promptId: string): void {
    const worker = this.activeWorkers.get(promptId);
    if (worker) {
      worker.kill('SIGTERM');
      this.activeWorkers.delete(promptId);
      console.log(`✗ Worker do prompt ${promptId} encerrado por cancelamento`);
    }
  }

  private async runPrompt(prompt: QueuedPrompt): Promise<void> {
    let creds: ClaudeCredentials;
    try {
      creds = await this.repository.getClaudeToken();
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      await this.repository.saveOutput(prompt.id, `Erro ao obter Claude token: ${error}`);
      await this.repository.updatePromptStatus(prompt.id, PromptStatus.FAILED, {retryCount: prompt.maxRetries});
      await this.repository.incrementCounter('failedCount');
      console.error(`✗ Prompt ${prompt.id} failed — Claude token unavailable: ${error}`);
      return;
    }
    await this.injectDependencyOutput(prompt);
    const baseCommit = await snapshotWorkingTree(prompt.workingDirectory);
    // O título é gerado em paralelo para não atrasar a entrega da resposta.
    const title = this.titler?.suggest(prompt, creds.token);
    const result = await this.executeInWorker(prompt, creds);

    const currentStatus = await this.repository.getPromptStatus(Number(prompt.id));
    if (currentStatus === PromptStatus.CANCELLED) {
      console.log(`↩ Prompt ${prompt.id} foi cancelado durante execução — resultado ignorado`);
      await this.repository.setLastProcessed(new Date());
      void this.triggerIteration();
      return;
    }

    await this.chats.exclusive(() => this.captureSession(prompt, result));
    // Renomeia com o prompt ainda em execução: nenhum outro do mesmo chat roda nesse meio tempo.
    if (result.sessionId) await this.applyTitle(prompt, (await title) ?? null);
    await this.results.process(prompt, result, creds.keyId, baseCommit);
    await this.results.updateRateLimits(creds.keyId, creds.token);
  }

  // A espera pelo título fica fora da trava, para não segurar a fila.
  private async applyTitle(prompt: QueuedPrompt, title: string | null): Promise<void> {
    await this.chats.exclusive(async () => this.titler?.apply(prompt, title));
  }

  renameChat(oldName: string, newName: string, persist: () => Promise<void>): Promise<void> {
    return this.chats.rename(oldName, newName, persist);
  }

  // Guarda o session_id do Claude no chat: no primeiro prompt, e também quando o Claude
  // devolve outro (ex.: /clear abre uma sessão nova), para o chat seguir na sessão certa.
  private async captureSession(prompt: QueuedPrompt, result: ExecutionResult): Promise<void> {
    if (!prompt.chatName) return;
    if (prompt.isSessionStart && !result.sessionId) {
      await this.cancelPendingChatPrompts(prompt.chatName, prompt.id);
      return;
    }
    const changed = !!prompt.sessionId && !!result.sessionId && result.sessionId !== prompt.sessionId;
    if (!result.sessionId || !(prompt.isSessionStart || changed)) return;
    await this.repository.updateChatSessionId(prompt.chatName, result.sessionId);
    await this.repository.updatePromptStatus(prompt.id, PromptStatus.EXECUTING, {sessionId: result.sessionId});
    console.log(`✓ Session ID capturado do Claude: ${result.sessionId}${changed ? ' (sessão trocada)' : ''}`);
  }

  private async executeInWorker(prompt: QueuedPrompt, creds: ClaudeCredentials): Promise<ExecutionResult> {
    const settings = {oauthToken: creds.token, claudeCommand: this.claudeCommand, timeout: this.timeout};
    const handlers = {
      onFlush: createLiveOutput(this.repository, prompt),
      onQuestion: (message: QuestionMessage, worker: ChildProcess) => this.handleQuestion(prompt, message, worker),
    };
    try {
      return await runInFork(this.activeWorkers, prompt, settings, handlers);
    } finally {
      await this.dropQuestion(prompt.id);
    }
  }

  private handleQuestion(prompt: QueuedPrompt, message: QuestionMessage, worker: ChildProcess): void {
    const pending = this.questions.register(prompt.id, worker, message.questionId, message.questions);
    console.log(`? Prompt ${prompt.id} aguardando resposta do usuário (${pending.questions.length} pergunta(s))`);
    void this.repository.notifyQuestionAsked(pending).catch(e => console.error('[queue] Falha ao notificar pergunta:', e));
  }

  private async dropQuestion(promptId: string): Promise<void> {
    const dropped = this.questions.clear(promptId);
    if (dropped) await this.repository.notifyQuestionResolved(promptId, dropped.questionId).catch(() => {});
  }

  listPendingQuestions(): PendingQuestion[] {
    return this.questions.list();
  }

  // Entrega a resposta ao Claude. false = a pergunta não está mais aberta.
  answerQuestion(promptId: string, questionId: string, reply: QuestionReply): boolean {
    const delivered = this.questions.answer(promptId, questionId, reply);
    if (delivered) void this.repository.notifyQuestionResolved(promptId, questionId).catch(() => {});
    return delivered;
  }

  private async getExecutingChatNames(): Promise<Set<string>> {
    const executing = await this.repository.listPrompts(PromptStatus.EXECUTING);
    return new Set(executing.map(p => p.chatName).filter((c): c is string => c !== null));
  }

  private sortByPriorityAndDate(prompts: QueuedPrompt[]): QueuedPrompt[] {
    return [...prompts].sort((a, b) => a.priority - b.priority || a.createdAt.getTime() - b.createdAt.getTime());
  }

  createChatSession(chatName: string, priority = CHAT_INITIAL_PRIORITY): {chatName: string; priority: number} {
    return {chatName, priority};
  }
}
