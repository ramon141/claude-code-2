import {ClaudeCodeInterface} from './claudeInterface';
import {QueuedPrompt, ExecutionResult, RateLimitInfo} from './queue.models';
import type {QuestionReply} from './question.types';
import {QuestionBridge, type QuestionMessage} from './workerQuestions';

type WorkerInput = {
  promptData: Pick<QueuedPrompt, 'id' | 'content' | 'workingDirectory' | 'sessionId' | 'contextFiles' | 'isSessionStart' | 'claudeModel'>;
  oauthToken: string;
  claudeCommand: string;
  timeout: number;
};

type WorkerResultData = {
  success: boolean;
  output: string;
  error: string;
  rateLimitInfo: RateLimitInfo | null;
  executionTime: number;
  sessionId: string | null;
  isCliNotFound: boolean;
  isAuthError: boolean;
  isWorkingDirUnavailable: boolean;
  inputTokens: number | null;
  outputTokens: number | null;
};

// Pai -> worker
type StartMessage = {type: 'start'; input: WorkerInput};
type AnswerMessage = {type: 'answer'; questionId: string; reply: QuestionReply};
type ParentMessage = StartMessage | AnswerMessage;

// Worker -> pai
type FlushMessage = {type: 'flush'; text: string};
type DoneMessage = {type: 'done'; result: WorkerResultData};
type ErrorMessage = {type: 'error'; message: string};
type WorkerMessage = FlushMessage | QuestionMessage | DoneMessage | ErrorMessage;

// Sem o canal IPC (API encerrada) não há para quem enviar.
function sendToParent(message: WorkerMessage): void {
  if (process.connected) process.send?.(message);
}

// O envio é assíncrono: o resultado final só pode ser seguido de process.exit()
// depois que o IPC confirmar a entrega, senão uma mensagem grande seria cortada.
function sendToParentAndWait(message: WorkerMessage): Promise<void> {
  return new Promise(resolve => {
    if (!process.send || !process.connected) return resolve();
    process.send(message, () => resolve());
  });
}

const questionBridge = new QuestionBridge(sendToParent);
const shutdownController = new AbortController();
const SHUTDOWN_GRACE_MS = 2000;

function toResultData(result: ExecutionResult): WorkerResultData {
  return {
    success: result.success,
    output: result.output,
    error: result.error,
    rateLimitInfo: result.rateLimitInfo,
    executionTime: result.executionTime,
    sessionId: result.sessionId,
    isCliNotFound: result.isCliNotFound,
    isAuthError: result.isAuthError,
    isWorkingDirUnavailable: result.isWorkingDirUnavailable,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
  };
}

async function runPrompt(input: WorkerInput): Promise<void> {
  try {
    const claude = new ClaudeCodeInterface(input.claudeCommand, input.timeout);
    const prompt = new QueuedPrompt(input.promptData);
    const result = await claude.executePrompt(prompt, input.oauthToken, {
      abortSignal: shutdownController.signal,
      onFlush: async (text: string) => sendToParent({type: 'flush', text}),
      onQuestion: (questions, signal) => questionBridge.ask(questions, signal),
    });
    await sendToParentAndWait({type: 'done', result: toResultData(result)});
  } catch (e) {
    await sendToParentAndWait({type: 'error', message: e instanceof Error ? e.message : String(e)});
  } finally {
    process.exit(0);
  }
}

process.on('message', (message: ParentMessage) => {
  if (message.type === 'answer') {
    questionBridge.resolve(message.questionId, message.reply);
    return;
  }
  void runPrompt(message.input);
});

// Cancelamento: aborta o SDK (que encerra o processo do Claude e suas ferramentas)
// antes de sair, para não deixar execuções órfãs rodando.
function shutdown(): void {
  shutdownController.abort();
  setTimeout(() => process.exit(0), SHUTDOWN_GRACE_MS);
}

process.on('SIGTERM', shutdown);
// O IPC fecha quando a API encerra
process.on('disconnect', shutdown);

export type {WorkerMessage, WorkerInput, WorkerResultData, ParentMessage};
