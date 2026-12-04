// Timeout que pode ser pausado: o tempo em que a execução fica esperando a
// resposta de uma pergunta ao usuário não conta contra o limite do prompt.
export class PausableTimeout {
  private timer: NodeJS.Timeout | null = null;
  private remainingMs: number;
  private startedAt = 0;

  constructor(totalMs: number, private onExpire: () => void) {
    this.remainingMs = totalMs;
  }

  start(): void {
    if (this.timer) return;
    this.startedAt = Date.now();
    this.timer = setTimeout(this.onExpire, this.remainingMs);
  }

  pause(): void {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.remainingMs = Math.max(0, this.remainingMs - (Date.now() - this.startedAt));
  }

  clear(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}
