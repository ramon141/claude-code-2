// Agrupa só os trechos que chegam quase juntos, para não mandar uma mensagem por token.
const MIN_SEND_GAP_MS = 50;

export type OutputSender = (text: string) => Promise<void>;

// Repassa a saída parcial assim que o Claude a produz: o envio é disparado pela chegada
// de texto novo, não por um relógio consultando o estado.
export class OutputEmitter {
  private timer: NodeJS.Timeout | null = null;
  private sentLength = 0;

  constructor(private read: () => string, private send?: OutputSender) {}

  changed(): void {
    if (!this.send || this.timer || this.read().length === this.sentLength) return;
    this.timer = setTimeout(() => this.emit(), MIN_SEND_GAP_MS);
  }

  stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private emit(): void {
    this.timer = null;
    const text = this.read();
    this.sentLength = text.length;
    void this.send?.(text).catch(() => {});
  }
}
