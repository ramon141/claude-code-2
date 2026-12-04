import type {SDKMessage, SDKResultMessage} from '../claudeSdk/agentSdk';
import {ExecutionResult} from './queue.models';
import {detectRateLimit} from './rateLimitDetector';

export type RunState = {
  stderr: string;
  currentOutput: string;
  // Perguntas respondidas: o resultado final do SDK não as contém.
  questionLog: string;
  sessionId: string | null;
  finalResult: string | null;
  isFinalError: boolean;
  timedOut: boolean;
  authFailed: boolean;
  crashMessage: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
};

const SECONDS_TO_MS = 1000;
const ERROR_OUTPUT_PREVIEW_CHARS = 200;
const ERRORS_SEPARATOR = '\n';
const PARAGRAPH_BREAK = '\n\n';
const AUTH_ASSISTANT_ERRORS: readonly string[] = ['authentication_failed', 'oauth_org_not_allowed'];
const AUTH_ERROR_PATTERNS = [
  'invalid token',
  'invalid api key',
  'unauthorized',
  'authentication failed',
  'authentication_error',
  'not logged in',
  'unauthenticated',
  'invalid oauth',
  'token expired',
  'invalid credentials',
] as const;

export const AUTH_ERROR_MSG = 'Token inválido ou expirado. Atualize o token nas configurações de contas.';

export function detectAuthError(output: string): boolean {
  const lower = output.toLowerCase();
  return AUTH_ERROR_PATTERNS.some(pattern => lower.includes(pattern));
}

export function createRunState(): RunState {
  return {
    stderr: '',
    currentOutput: '',
    questionLog: '',
    sessionId: null,
    finalResult: null,
    isFinalError: false,
    timedOut: false,
    authFailed: false,
    crashMessage: null,
    inputTokens: null,
    outputTokens: null,
  };
}

function applyResult(message: SDKResultMessage, state: RunState): void {
  state.sessionId = message.session_id ?? null;
  state.isFinalError = message.is_error;
  state.finalResult = message.subtype === 'success' ? message.result : message.errors.join(ERRORS_SEPARATOR);
  const usage = message.usage;
  state.inputTokens = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
  state.outputTokens = usage.output_tokens ?? 0;
}

function extractTextDelta(message: SDKMessage): string {
  if (message.type !== 'stream_event') return '';
  const event = message.event;
  if (event.type !== 'content_block_delta') return '';
  return event.delta.type === 'text_delta' ? event.delta.text : '';
}

export function applyMessage(message: SDKMessage, state: RunState): void {
  state.currentOutput += extractTextDelta(message);
  if (message.type === 'assistant' && message.error && AUTH_ASSISTANT_ERRORS.includes(message.error)) state.authFailed = true;
  if (message.type === 'result') applyResult(message, state);
}

export function appendQuestionRecord(state: RunState, record: string): void {
  state.questionLog += record;
  state.currentOutput += state.currentOutput ? `${PARAGRAPH_BREAK}${record}` : record;
}

function composeOutput(state: RunState): string {
  return state.finalResult === null ? state.currentOutput : state.questionLog + state.finalResult;
}

function timedOutResult(timeoutSeconds: number, executionTime: number): ExecutionResult {
  return new ExecutionResult({success: false, output: '', error: `Execution timed out after ${timeoutSeconds}s`, executionTime});
}

export function buildRunResult(state: RunState, startTime: number, timeoutSeconds: number): ExecutionResult {
  const executionTime = (Date.now() - startTime) / SECONDS_TO_MS;
  if (state.timedOut) return timedOutResult(timeoutSeconds, executionTime);
  // A detecção de erro olha só o texto do Claude, sem as perguntas registradas
  const claudeText = state.finalResult ?? state.currentOutput;
  const stderr = state.stderr || state.crashMessage || '';
  const combined = claudeText + stderr;
  // Só procura limite e erro de token em execuções com erro: uma resposta válida
  // pode citar "limit exceeded" ou "rejectUnauthorized"
  const hasError = state.isFinalError || state.crashMessage !== null;
  const rateLimitInfo = hasError ? detectRateLimit(combined) : null;
  const isAuthError = hasError && !rateLimitInfo?.isRateLimited && (state.authFailed || detectAuthError(combined));
  const success = !hasError && !isAuthError;
  if (!success) {
    console.error(`✗ SDK isFinalError=${state.isFinalError} isAuthError=${isAuthError} stderr=${JSON.stringify(stderr.substring(0, ERROR_OUTPUT_PREVIEW_CHARS))} output=${JSON.stringify(claudeText.substring(0, ERROR_OUTPUT_PREVIEW_CHARS))}`);
  }
  return new ExecutionResult({
    success,
    output: isAuthError ? AUTH_ERROR_MSG : composeOutput(state),
    error: isAuthError ? AUTH_ERROR_MSG : stderr,
    rateLimitInfo,
    isAuthError,
    executionTime,
    sessionId: state.sessionId,
    inputTokens: state.inputTokens,
    outputTokens: state.outputTokens,
  });
}
