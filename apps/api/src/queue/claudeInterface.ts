import {ExecutionResult, QueuedPrompt} from './queue.models';
import {detectAuthError} from './claudeRunState';
import {ClaudeSdkRunner, type RunHooks} from './claudeSdkRunner';
import {ensureWorkingDirectory} from './workingDirectory';

const VERIFY_TIMEOUT_MS = 10_000;
const DEFAULT_CLAUDE_COMMAND = 'claude';
const DEFAULT_TIMEOUT_SECONDS = 3600;
const MIN_REDACTABLE_TOKEN_LENGTH = 8;
const TOKEN_REDACTED = '[TOKEN_REDACTED]';

function redactToken(text: string, token: string): string {
  if (!token || token.length < MIN_REDACTABLE_TOKEN_LENGTH) return text;
  return text.split(token).join(TOKEN_REDACTED);
}

export class ClaudeCodeInterface {
  claudeCommand: string;
  timeout: number;

  constructor(claudeCommand: string = DEFAULT_CLAUDE_COMMAND, timeout: number = DEFAULT_TIMEOUT_SECONDS) {
    this.claudeCommand = claudeCommand;
    this.timeout = timeout;
  }

  async executePrompt(prompt: QueuedPrompt, oauthToken: string, hooks: RunHooks = {}): Promise<ExecutionResult> {
    const directoryError = ensureWorkingDirectory(prompt.workingDirectory);
    if (directoryError) {
      return new ExecutionResult({success: false, output: directoryError, error: directoryError, isWorkingDirUnavailable: true});
    }
    const runner = new ClaudeSdkRunner({claudeCommand: this.claudeCommand, timeoutSeconds: this.timeout});
    const result = await runner.run(prompt, oauthToken, hooks);
    // Garante que o token não apareça em nenhum campo do resultado
    return new ExecutionResult({
      ...result,
      output: redactToken(result.output, oauthToken),
      error: redactToken(result.error, oauthToken),
    });
  }

  detectAuthError(output: string): boolean {
    return detectAuthError(output);
  }

  testConnection(): [boolean, string] {
    try {
      const {spawnSync} = require('child_process') as typeof import('child_process');
      const result = spawnSync(this.claudeCommand, ['--help'], {encoding: 'utf-8', timeout: VERIFY_TIMEOUT_MS});
      if (result.error) {
        const isNotFound = (result.error as NodeJS.ErrnoException).code === 'ENOENT';
        return isNotFound
          ? [false, `Claude Code CLI not found: ${this.claudeCommand}`]
          : [false, `Claude Code CLI test failed: ${result.error.message}`];
      }
      return result.status === 0 ? [true, 'Claude Code CLI is working'] : [false, `Claude Code CLI error: ${result.stderr}`];
    } catch (e) {
      return [false, `Claude Code CLI test failed: ${e}`];
    }
  }
}
