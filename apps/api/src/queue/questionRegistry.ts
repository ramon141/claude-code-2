import type {ChildProcess} from 'child_process';
import type {ParentMessage} from './claudeWorker';
import type {AskedQuestion, PendingQuestion, QuestionReply} from './question.types';

type Entry = {pending: PendingQuestion; worker: ChildProcess};

// Perguntas do Claude (AskUserQuestion) aguardando resposta, por prompt. Cada
// prompt tem no máximo uma pergunta aberta: o Claude fica bloqueado até a resposta.
export class QuestionRegistry {
  private entries = new Map<string, Entry>();

  register(promptId: string, worker: ChildProcess, questionId: string, questions: AskedQuestion[]): PendingQuestion {
    const pending: PendingQuestion = {promptId, questionId, questions, askedAt: new Date().toISOString()};
    this.entries.set(promptId, {pending, worker});
    return pending;
  }

  list(): PendingQuestion[] {
    return [...this.entries.values()].map(entry => entry.pending);
  }

  // Entrega a resposta ao worker. false = não há pergunta aberta com esse id.
  answer(promptId: string, questionId: string, reply: QuestionReply): boolean {
    const entry = this.entries.get(promptId);
    if (!entry || entry.pending.questionId !== questionId || !entry.worker.connected) return false;
    this.entries.delete(promptId);
    const message: ParentMessage = {type: 'answer', questionId, reply};
    entry.worker.send(message);
    return true;
  }

  clear(promptId: string): PendingQuestion | undefined {
    const entry = this.entries.get(promptId);
    this.entries.delete(promptId);
    return entry?.pending;
  }
}
