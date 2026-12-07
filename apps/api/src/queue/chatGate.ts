import type {QueuedPrompt} from './queue.models';

const settle = (): void => {};

// Os prompts em execução guardam o chatName em memória. Aqui a renomeação e os trechos
// da fila que procuram o chat pelo nome rodam um de cada vez, para nenhum usar o nome antigo.
export class ChatGate {
  private tail: Promise<void> = Promise.resolve();
  private running = new Set<QueuedPrompt>();

  exclusive<T>(task: () => Promise<T>): Promise<T> {
    const result = this.tail.then(task);
    this.tail = result.then(settle, settle);
    return result;
  }

  track(prompt: QueuedPrompt): void {
    this.running.add(prompt);
  }

  release(prompt: QueuedPrompt): void {
    this.running.delete(prompt);
  }

  rename(oldName: string, newName: string, persist: () => Promise<void>): Promise<void> {
    return this.exclusive(async () => {
      await persist();
      for (const prompt of this.running) {
        if (prompt.chatName === oldName) prompt.chatName = newName;
      }
    });
  }
}
