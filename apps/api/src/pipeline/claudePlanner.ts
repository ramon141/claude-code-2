import type {SchemaObject} from '@loopback/rest';
import {loadAgentSdk, type AgentQueryOptions, type SDKResultMessage} from '../claudeSdk/agentSdk';
import {buildClaudeEnv} from '../claudeSdk/claudeEnv';
import {PlannerError} from './pipeline.types';
import {PLANNER_CWD} from './pipelineSession';

const PLANNER_TIMEOUT_MS = 600_000;
const ERROR_PREVIEW_CHARS = 300;
const CLI_NOT_FOUND_CODE = 'ENOENT';
const CLI_NOT_FOUND_MESSAGE = 'Claude Code CLI não encontrado';
const TIMEOUT_MESSAGE = 'O Claude demorou demais para gerar o pipeline';
const INVALID_RESPONSE_MESSAGE = 'Resposta inválida do Claude';
const TOKEN_REDACTED = '[TOKEN_REDACTED]';

export type PlannerResult<TPlan> = {
  plan: TPlan;
  sessionId: string;
};

export type PlannerSettings = {
  claudeCommand: string;
  oauthToken: string;
  resumeSessionId?: string | null;
};

function invalidResponse(detail: string, token: string): PlannerError {
  const safeDetail = detail.split(token).join(TOKEN_REDACTED).substring(0, ERROR_PREVIEW_CHARS);
  return new PlannerError(`${INVALID_RESPONSE_MESSAGE}: ${safeDetail}`);
}

function toPlannerResult<TPlan>(result: SDKResultMessage | null, failureDetail: string, token: string): PlannerResult<TPlan> {
  if (!result) throw invalidResponse(failureDetail, token);
  if (result.is_error || result.subtype !== 'success' || !result.structured_output) {
    throw invalidResponse(result.subtype === 'success' ? result.result : failureDetail, token);
  }
  return {plan: result.structured_output as TPlan, sessionId: result.session_id ?? ''};
}

// Sem ferramentas e sem MCP: o planejamento não pode tocar em arquivos.
function buildOptions(settings: PlannerSettings, schema: SchemaObject, abortController: AbortController): AgentQueryOptions {
  return {
    cwd: PLANNER_CWD,
    env: buildClaudeEnv(settings.oauthToken),
    pathToClaudeCodeExecutable: settings.claudeCommand,
    tools: [],
    strictMcpConfig: true,
    outputFormat: {type: 'json_schema', schema: {...schema}},
    abortController,
    ...(settings.resumeSessionId ? {resume: settings.resumeSessionId} : {}),
  };
}

export async function runPlanner<TPlan>(prompt: string, settings: PlannerSettings, schema: SchemaObject): Promise<PlannerResult<TPlan>> {
  const abortController = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    abortController.abort();
  }, PLANNER_TIMEOUT_MS);
  let result: SDKResultMessage | null = null;
  let failure: Error | null = null;
  try {
    const sdk = await loadAgentSdk();
    for await (const message of sdk.query({prompt, options: buildOptions(settings, schema, abortController)})) {
      if (message.type === 'result') result = message;
    }
  } catch (error) {
    failure = error as Error;
  } finally {
    clearTimeout(timer);
  }
  if (timedOut) throw new PlannerError(TIMEOUT_MESSAGE);
  if (!result && failure) {
    const notFound = (failure as NodeJS.ErrnoException).code === CLI_NOT_FOUND_CODE;
    throw new PlannerError(notFound ? CLI_NOT_FOUND_MESSAGE : failure.message);
  }
  return toPlannerResult<TPlan>(result, failure?.message ?? '', settings.oauthToken);
}
