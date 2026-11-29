import {ChildProcess, spawn} from 'child_process';
import type {SchemaObject} from '@loopback/rest';
import {PlannerError} from './pipeline.types';
import {PLANNER_CWD} from './pipelineSession';

const PLANNER_TIMEOUT_MS = 600_000;
const ERROR_PREVIEW_CHARS = 300;
const TOKEN_ENV_VAR = 'CLAUDE_CODE_OAUTH_TOKEN';
const CLI_NOT_FOUND_CODE = 'ENOENT';
const CLI_NOT_FOUND_MESSAGE = 'Claude Code CLI não encontrado';
const TIMEOUT_MESSAGE = 'O Claude demorou demais para gerar o pipeline';
const INVALID_RESPONSE_MESSAGE = 'Resposta inválida do Claude';

// Sem ferramentas e sem MCP: o planejamento não pode tocar em arquivos.
const PLANNER_ARGS = [
  '--print',
  '--output-format', 'json',
  '--tools', '',
  '--strict-mcp-config',
];

type CliResult<TPlan> = {
  is_error?: boolean;
  result?: string;
  structured_output?: TPlan;
  session_id?: string;
};

export type PlannerResult<TPlan> = {
  plan: TPlan;
  sessionId: string;
};

export type PlannerSettings = {
  claudeCommand: string;
  oauthToken: string;
  resumeSessionId?: string | null;
};

function parseCliOutput<TPlan>(stdout: string, stderr: string, token: string): PlannerResult<TPlan> {
  const failure = (detail: string): PlannerError => {
    const safeDetail = detail.split(token).join('[TOKEN_REDACTED]').substring(0, ERROR_PREVIEW_CHARS);
    return new PlannerError(`${INVALID_RESPONSE_MESSAGE}: ${safeDetail}`);
  };
  let parsed: CliResult<TPlan>;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw failure(stderr || stdout);
  }
  if (parsed.is_error || !parsed.structured_output) throw failure(parsed.result || stderr);
  return {plan: parsed.structured_output, sessionId: parsed.session_id ?? ''};
}

function collectOutput<TPlan>(child: ChildProcess, token: string): Promise<PlannerResult<TPlan>> {
  return new Promise((resolve, reject) => {
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new PlannerError(TIMEOUT_MESSAGE));
    }, PLANNER_TIMEOUT_MS);
    child.stdout?.setEncoding('utf-8').on('data', (chunk: string) => {stdout += chunk;});
    child.stderr?.setEncoding('utf-8').on('data', (chunk: string) => {stderr += chunk;});
    child.on('error', (error: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      reject(new PlannerError(error.code === CLI_NOT_FOUND_CODE ? CLI_NOT_FOUND_MESSAGE : error.message));
    });
    child.on('close', () => {
      clearTimeout(timer);
      try {
        resolve(parseCliOutput<TPlan>(stdout, stderr, token));
      } catch (error) {
        reject(error);
      }
    });
  });
}

export function runPlanner<TPlan>(prompt: string, settings: PlannerSettings, schema: SchemaObject): Promise<PlannerResult<TPlan>> {
  const args = [...PLANNER_ARGS, '--json-schema', JSON.stringify(schema)];
  if (settings.resumeSessionId) args.push('--resume', settings.resumeSessionId);
  const child = spawn(settings.claudeCommand, args, {
    cwd: PLANNER_CWD,
    env: {...process.env, [TOKEN_ENV_VAR]: settings.oauthToken},
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const result = collectOutput<TPlan>(child, settings.oauthToken);
  child.stdin?.on('error', () => {});
  child.stdin?.end(prompt);
  return result;
}
