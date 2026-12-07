import type {QueuedPrompt} from './queue.models';

// Dá ao chat com nome provisório o título gerado pelo Claude.
export interface ChatTitler {
  suggest(prompt: QueuedPrompt, oauthToken: string): Promise<string | null>;
  apply(prompt: QueuedPrompt, title: string | null): Promise<void>;
}
