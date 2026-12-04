import * as fs from 'fs';
import * as path from 'path';
import {
  loadAgentSdk,
  type AgentQuery,
  type AgentQueryOptions,
  type AskUserQuestionInput,
  type CanUseTool,
} from '../claudeSdk/agentSdk';
import {buildClaudeEnv} from '../claudeSdk/claudeEnv';
import {OutputEmitter} from './outputEmitter';
import {PausableTimeout} from './pausableTimeout';
import {ExecutionResult, QueuedPrompt} from './queue.models';
import {appendQuestionRecord, applyMessage, buildRunResult, createRunState, type RunState} from './claudeRunState';
import {formatQuestionRecord} from './questionRecord';
import type {AskedQuestion, QuestionReply} from './question.types';

export type RunHooks = {
  // Aborta a execução de fora (ex.: o worker recebeu SIGTERM por cancelamento).
  abortSignal?: AbortSignal;
  onFlush?: (text: string) => Promise<void>;
  onQuestion?: (questions: AskedQuestion[], signal: AbortSignal) => Promise<QuestionReply>;
};

export type RunnerSettings = {
  claudeCommand: string;
  timeoutSeconds: number;
};

const SECONDS_TO_MS = 1000;
const ASK_USER_QUESTION_TOOL = 'AskUserQuestion';
const CLI_NOT_FOUND_CODE = 'ENOENT';
const CLI_NOT_FOUND_MSG = 'Claude Code CLI não encontrado. Instale com: npm install -g @anthropic-ai/claude-code';
const QUESTION_SKIPPED_MESSAGE = 'O usuário optou por não responder a esta pergunta. Prossiga com a melhor suposição razoável.';
const QUESTION_INVALID_MESSAGE = 'A pergunta enviada é inválida.';
const INTERRUPTED_MESSAGE = 'Execution interrupted before the Claude result was received';

function buildPromptText(prompt: QueuedPrompt, workingDir: string): string {
  if (prompt.contextFiles.length === 0) return prompt.content;
  const refs = prompt.contextFiles
    .filter(file => {
      const resolved = path.resolve(workingDir, file);
      const exists = fs.existsSync(resolved);
      if (!exists) console.warn(`[claude] arquivo não encontrado e ignorado: ${resolved}`);
      return exists;
    })
    .map(file => `@${file}`);
  console.log(`[claude] contextFiles recebidos: ${JSON.stringify(prompt.contextFiles)}`);
  console.log(`[claude] refs geradas: ${JSON.stringify(refs)}`);
  return refs.length > 0 ? `${refs.join(' ')} ${prompt.content}` : prompt.content;
}

function toAskedQuestions(input: AskUserQuestionInput): AskedQuestion[] {
  return input.questions.map(item => ({
    question: item.question,
    header: item.header,
    multiSelect: item.multiSelect,
    options: item.options.map(({label, description, preview}) => ({label, description, ...(preview ? {preview} : {})})),
  }));
}

type ToolInput = Parameters<CanUseTool>[1];

function readQuestionInput(input: ToolInput): AskUserQuestionInput | null {
  const {questions} = input;
  if (!Array.isArray(questions) || questions.length === 0) return null;
  return {questions: questions as AskUserQuestionInput['questions']};
}

type ReplyHandler = (questions: AskedQuestion[], reply: QuestionReply) => void;

// Só a AskUserQuestion exige o usuário: as demais ferramentas já são aprovadas
// pelo modo bypassPermissions antes de chegar aqui.
function buildCanUseTool(hooks: RunHooks, timer: PausableTimeout, onReply: ReplyHandler): CanUseTool {
  return async (toolName, input, {signal}) => {
    if (toolName !== ASK_USER_QUESTION_TOOL || !hooks.onQuestion) return {behavior: 'allow', updatedInput: input};
    const asked = readQuestionInput(input);
    if (!asked) return {behavior: 'deny', message: QUESTION_INVALID_MESSAGE};
    timer.pause();
    try {
      const questions = toAskedQuestions(asked);
      const reply = await hooks.onQuestion(questions, signal);
      if (!signal.aborted) onReply(questions, reply);
      if (reply.skipped) return {behavior: 'deny', message: QUESTION_SKIPPED_MESSAGE};
      return {behavior: 'allow', updatedInput: {...input, answers: reply.answers}};
    } finally {
      timer.start();
    }
  };
}

type OptionsInput = {
  prompt: QueuedPrompt;
  workingDir: string;
  oauthToken: string;
  claudeCommand: string;
  abortController: AbortController;
  state: RunState;
  canUseTool: CanUseTool | undefined;
};

function buildOptions(input: OptionsInput): AgentQueryOptions {
  const {prompt, workingDir, oauthToken, claudeCommand, abortController, state, canUseTool} = input;
  return {
    cwd: workingDir,
    env: buildClaudeEnv(oauthToken),
    pathToClaudeCodeExecutable: claudeCommand,
    permissionMode: 'bypassPermissions',
    allowDangerouslySkipPermissions: true,
    includePartialMessages: true,
    abortController,
    stderr: (data: string) => {state.stderr += data;},
    ...(prompt.claudeModel ? {model: prompt.claudeModel} : {}),
    ...(prompt.sessionId ? {resume: prompt.sessionId} : {}),
    ...(canUseTool ? {canUseTool} : {}),
  };
}

function notFoundResult(startTime: number): ExecutionResult {
  return new ExecutionResult({
    success: false,
    output: CLI_NOT_FOUND_MSG,
    error: CLI_NOT_FOUND_MSG,
    isCliNotFound: true,
    executionTime: (Date.now() - startTime) / SECONDS_TO_MS,
  });
}

// O SDK lança depois de entregar um resultado com erro; nesse caso o resultado
// já está no estado e a exceção não traz informação nova.
function recordFailure(error: Error, state: RunState): void {
  if (state.timedOut || state.finalResult !== null) return;
  state.crashMessage = `Execution failed: ${error.message}`;
}

// Um stream que termina sem a mensagem de resultado (abortado ou interrompido)
// não é uma execução bem-sucedida.
function markInterruptedIfNoResult(state: RunState): void {
  if (state.timedOut || state.finalResult !== null || state.crashMessage !== null) return;
  state.crashMessage = INTERRUPTED_MESSAGE;
}

async function consume(stream: AgentQuery, state: RunState, output: OutputEmitter): Promise<void> {
  for await (const message of stream) {
    applyMessage(message, state);
    output.changed();
  }
}

export class ClaudeSdkRunner {
  constructor(private settings: RunnerSettings) {}

  async run(prompt: QueuedPrompt, oauthToken: string, hooks: RunHooks): Promise<ExecutionResult> {
    const startTime = Date.now();
    const workingDir = path.resolve(prompt.workingDirectory);
    const state = createRunState();
    const abortController = new AbortController();
    const timer = new PausableTimeout(this.settings.timeoutSeconds * SECONDS_TO_MS, () => {
      state.timedOut = true;
      abortController.abort();
    });
    const output = new OutputEmitter(() => state.currentOutput, hooks.onFlush);
    hooks.abortSignal?.addEventListener('abort', () => abortController.abort(), {once: true});
    try {
      const sdk = await loadAgentSdk();
      const recordReply: ReplyHandler = (questions, reply) => {
        appendQuestionRecord(state, formatQuestionRecord(questions, reply));
        output.changed();
      };
      const canUseTool = hooks.onQuestion ? buildCanUseTool(hooks, timer, recordReply) : undefined;
      const options = buildOptions({prompt, workingDir, oauthToken, claudeCommand: this.settings.claudeCommand, abortController, state, canUseTool});
      timer.start();
      await consume(sdk.query({prompt: buildPromptText(prompt, workingDir), options}), state, output);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === CLI_NOT_FOUND_CODE) return notFoundResult(startTime);
      recordFailure(error as Error, state);
    } finally {
      timer.clear();
      output.stop();
    }
    markInterruptedIfNoResult(state);
    return buildRunResult(state, startTime, this.settings.timeoutSeconds);
  }
}
