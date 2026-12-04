import type {IStorageRepository} from './IStorageRepository';
import type {QueuedPrompt} from './queue.models';

// A tela recebe cada trecho na hora; o banco só precisa estar razoavelmente em dia
// (para quem recarregar no meio da execução).
const PERSIST_GAP_MS = 1000;

export function createLiveOutput(repository: IStorageRepository, prompt: QueuedPrompt): (text: string) => Promise<void> {
  let savedAt = 0;
  return async text => {
    repository.publishPartialOutput(prompt.id, prompt.chatName, text);
    if (Date.now() - savedAt < PERSIST_GAP_MS) return;
    savedAt = Date.now();
    await repository.persistPartialOutput(prompt.id, text);
  };
}
