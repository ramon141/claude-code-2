import {ChildProcess, spawn} from 'child_process';
import {tmpdir} from 'os';
import {PipelinePlan, PlannerError} from './pipeline.types';
import {PLAN_JSON_SCHEMA} from './pipelinePrompt';

const PLANNER_TIMEOUT_MS = 240_000;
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
  '--json-schema', JSON.stringify(PLAN_JSON_SCHEMA),
  '--tools', '',
  '--strict-mcp-config',
  '--no-session-persistence',
];

type CliResult = {
  is_error?: boolean;
  result?: string;
  structured_output?: PipelinePlan;
};

export type PlannerSettings = {
  claudeCommand: string;
  oauthToken: string;
};

function parseCliOutput(stdout: string, stderr: string, token: string): PipelinePlan {
  const failure = (detail: string): PlannerError => {
    const safeDetail = detail.split(token).join('[TOKEN_REDACTED]').substring(0, ERROR_PREVIEW_CHARS);
    return new PlannerError(`${INVALID_RESPONSE_MESSAGE}: ${safeDetail}`);
  };
  let parsed: CliResult;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw failure(stderr || stdout);
  }
  if (parsed.is_error || !parsed.structured_output) throw failure(parsed.result || stderr);
  return parsed.structured_output;
}

function collectOutput(child: ChildProcess, token: string): Promise<PipelinePlan> {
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
        resolve(parseCliOutput(stdout, stderr, token));
      } catch (error) {
        reject(error);
      }
    });
  });
}

export function runPlanner(prompt: string, settings: PlannerSettings): Promise<PipelinePlan> {
  const child = spawn(settings.claudeCommand, PLANNER_ARGS, {
    cwd: tmpdir(),
    env: {...process.env, [TOKEN_ENV_VAR]: settings.oauthToken},
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const result = collectOutput(child, settings.oauthToken);
  child.stdin?.on('error', () => {});
  child.stdin?.end(prompt);
  return result;
}
