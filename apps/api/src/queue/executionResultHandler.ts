import {QueuedPrompt, PromptStatus, ExecutionResult} from './queue.models';
import {IStorageRepository} from './IStorageRepository';
import {fetchRateLimits} from './rateLimitsService';
import {getGitDiff} from './gitDiff';

// Aplica o resultado de uma execução do Claude ao estado do prompt (status,
// saída, diff, retries, rodízio de contas) e atualiza os limites da conta.
export class ExecutionResultHandler {
  constructor(
    private repository: IStorageRepository,
    private triggerIteration: () => Promise<void>,
  ) {}

  async updateRateLimits(keyId: number, oauthToken: string): Promise<void> {
    try {
      const limits = await fetchRateLimits(oauthToken);
      if (limits.sessionLimitPercentage === null && limits.weeklyLimitPercentage === null) {
        console.warn('⚠ Rate limit headers ausentes na resposta — limites não atualizados');
        return;
      }
      const session = limits.sessionLimitPercentage ?? 0;
      const weekly = limits.weeklyLimitPercentage ?? 0;
      await this.repository.patchLimitsByKeyId(keyId, {...limits, sessionLimitPercentage: session, weeklyLimitPercentage: weekly});
      console.log(`✓ Rate limits updated: 5h=${session}% 7d=${weekly}%`);
    } catch (e) {
      console.warn(`⚠ Failed to update rate limits: ${e}`);
    }
  }

  async process(prompt: QueuedPrompt, result: ExecutionResult, keyId: number, baseCommit: string | null = null): Promise<void> {
    if (result.success) await this.handleSuccess(prompt, result, baseCommit);
    else if (result.isCliNotFound || result.isAuthError || result.isWorkingDirUnavailable) await this.handleFatalError(prompt, result.output);
    else if (result.isRateLimited) await this.handleRateLimit(prompt, result, keyId);
    else await this.handleFailure(prompt, result);
    await this.repository.setLastProcessed(new Date());
    void this.triggerIteration();
  }

  private async handleSuccess(prompt: QueuedPrompt, result: ExecutionResult, baseCommit: string | null): Promise<void> {
    await this.repository.updatePromptStatus(prompt.id, PromptStatus.COMPLETED, {
      isSessionStart: false,
      inputTokens: result.inputTokens ?? undefined,
      outputTokens: result.outputTokens ?? undefined,
    });
    if (result.output) await this.repository.saveOutput(prompt.id, result.output);
    const diff = await getGitDiff(prompt.workingDirectory, baseCommit);
    if (diff) {
      await this.repository.saveDiff(prompt.id, diff);
      if (baseCommit) await this.repository.saveBaseRef(prompt.id, baseCommit);
    }
    await this.repository.incrementCounter('totalProcessed');
    console.log(`✓ Prompt ${prompt.id} completed in ${result.executionTime.toFixed(1)}s`);
  }

  private async handleRateLimit(prompt: QueuedPrompt, result: ExecutionResult, keyId: number): Promise<void> {
    const resetTime = result.rateLimitInfo?.resetTime ?? undefined;
    if (resetTime) await this.repository.markKeyRateLimited(keyId, resetTime);
    if (result.rateLimitInfo?.limitMessage) await this.repository.saveOutput(prompt.id, result.rateLimitInfo.limitMessage);
    await this.repository.incrementCounter('rateLimitedCount');

    const newRetryCount = prompt.retryCount + 1;
    const canFailover = newRetryCount < prompt.maxRetries
      && await this.repository.canFailoverToAnotherKey(keyId);
    if (canFailover) {
      await this.repository.updatePromptStatus(prompt.id, PromptStatus.QUEUED, {retryCount: newRetryCount});
      console.log(`⚠ Prompt ${prompt.id} rate limited — re-enfileirado para outra conta (rodízio)`);
      void this.triggerIteration();
      return;
    }
    await this.repository.updatePromptStatus(prompt.id, PromptStatus.RATE_LIMITED, {
      rateLimitedAt: new Date(), retryCount: newRetryCount, resetTime,
    });
    console.log(`⚠ Prompt ${prompt.id} rate limited`);
  }

  private async handleFailure(prompt: QueuedPrompt, result: ExecutionResult): Promise<void> {
    const newRetryCount = prompt.retryCount + 1;
    const canRetry = newRetryCount < prompt.maxRetries;
    await this.repository.updatePromptStatus(prompt.id, canRetry ? PromptStatus.QUEUED : PromptStatus.FAILED, {retryCount: newRetryCount});
    const failureOutput = [...new Set([result.output, result.error])].filter(Boolean).join('\n');
    if (failureOutput) await this.repository.saveOutput(prompt.id, failureOutput);
    if (canRetry) {
      console.log(`✗ Prompt ${prompt.id} failed, retry (${newRetryCount}/${prompt.maxRetries})`);
    } else {
      await this.repository.incrementCounter('failedCount');
      console.log(`✗ Prompt ${prompt.id} failed permanently`);
    }
  }

  private async handleFatalError(prompt: QueuedPrompt, message: string): Promise<void> {
    await this.repository.updatePromptStatus(prompt.id, PromptStatus.FAILED, {});
    await this.repository.saveOutput(prompt.id, message);
    await this.repository.incrementCounter('failedCount');
    console.error(`✗ Prompt ${prompt.id} falhou permanentemente: ${message}`);
  }
}
