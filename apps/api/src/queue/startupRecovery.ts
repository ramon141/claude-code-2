import {PromptStatus} from './queue.models';
import type {IStorageRepository} from './IStorageRepository';

// Prompts que ficaram em "executing" (app fechou no meio) voltam para a fila.
// Retorna quantos prompts estão na fila ao final, aguardando decisão do usuário.
export async function recoverStartupQueue(repository: IStorageRepository): Promise<number> {
  const executing = await repository.listPrompts(PromptStatus.EXECUTING);
  if (executing.length > 0) console.log(`[queue] Recovering ${executing.length} prompt(s) stuck in executing...`);
  for (const prompt of executing) {
    await repository.updatePromptStatus(prompt.id, PromptStatus.QUEUED, {});
    console.log(`↻ Prompt ${prompt.id} recovered executing → queued`);
  }
  const queued = await repository.listPrompts(PromptStatus.QUEUED);
  return queued.length;
}

// Usuário recusou rodar: os prompts viram rascunho e podem ser executados depois.
export async function moveQueuedToDraft(repository: IStorageRepository): Promise<void> {
  const queued = await repository.listPrompts(PromptStatus.QUEUED);
  for (const prompt of queued) {
    await repository.updatePromptStatus(prompt.id, PromptStatus.DRAFT, {});
    console.log(`⏸ Prompt ${prompt.id} movido para rascunho (execução recusada na inicialização)`);
  }
}
