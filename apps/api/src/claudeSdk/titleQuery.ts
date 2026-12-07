import {loadAgentSdk, type AgentQuery, type SDKUserMessage} from './agentSdk';
import {buildClaudeEnv} from './claudeEnv';

export type TitleQuerySettings = {
  claudeCommand: string;
  oauthToken: string;
  workingDirectory: string;
  description: string;
};

// O SDK implementa o gerador de título do Claude Code, mas não o declara nos tipos.
type TitleCapableQuery = AgentQuery & {
  generateSessionTitle(description: string, options: {persist: boolean}): Promise<string | null | undefined>;
};

const TITLE_TIMEOUT_MS = 30_000;

async function* idlePrompt(signal: AbortSignal): AsyncGenerator<SDKUserMessage, void> {
  await new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), {once: true}));
}

export async function queryChatTitle(settings: TitleQuerySettings): Promise<string | null> {
  const sdk = await loadAgentSdk();
  const abortController = new AbortController();
  const timer = setTimeout(() => abortController.abort(), TITLE_TIMEOUT_MS);
  const stream = sdk.query({
    prompt: idlePrompt(abortController.signal),
    options: {
      cwd: settings.workingDirectory,
      env: buildClaudeEnv(settings.oauthToken),
      pathToClaudeCodeExecutable: settings.claudeCommand,
      abortController,
    },
  }) as TitleCapableQuery;
  try {
    await stream.initializationResult();
    return (await stream.generateSessionTitle(settings.description, {persist: false})) ?? null;
  } finally {
    clearTimeout(timer);
    stream.close();
    abortController.abort();
  }
}
