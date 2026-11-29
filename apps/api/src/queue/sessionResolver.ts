import {IStorageRepository} from './IStorageRepository';
import {QueuedPrompt, PromptStatus} from './queue.models';

// O início de sessão do chat em rate limit ainda vai rodar; quem vem depois espera.
async function isSessionStartRateLimited(repository: IStorageRepository, chatName: string): Promise<boolean> {
  const limited = await repository.listPrompts(PromptStatus.RATE_LIMITED);
  return limited.some(p => p.chatName === chatName && p.isSessionStart);
}

// A sessão do chat é a fonte da verdade: sem ela, o prompt da vez a inicia,
// mesmo que um anterior tenha falhado ou sido cancelado antes de criá-la.
export async function resolveSessionId(
  repository: IStorageRepository,
  prompt: QueuedPrompt,
): Promise<QueuedPrompt | null> {
  if (prompt.sessionId || prompt.isSessionStart) return prompt;
  if (!prompt.chatName) {
    console.warn(`⚠ Prompt ${prompt.id} sem sessionId nem chatName — ignorado.`);
    await repository.updatePromptStatus(prompt.id, PromptStatus.FAILED, {retryCount: prompt.maxRetries});
    return null;
  }
  const sessionId = await repository.getSessionIdByChatName(prompt.chatName);
  if (sessionId) {
    prompt.sessionId = sessionId;
    return prompt;
  }
  if (await isSessionStartRateLimited(repository, prompt.chatName)) {
    console.warn(`⚠ Prompt ${prompt.id}: chat '${prompt.chatName}' aguardando o início da sessão sair do rate limit.`);
    return null;
  }
  prompt.isSessionStart = true;
  return prompt;
}
