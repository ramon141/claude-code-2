import {v4 as uuidv4} from 'uuid';
import {SKIPPED_REPLY, type AskedQuestion, type QuestionReply} from './question.types';

export type QuestionMessage = {type: 'question'; questionId: string; questions: AskedQuestion[]};

type Resolver = (reply: QuestionReply) => void;

// Lado do worker: envia a pergunta ao processo pai e espera a resposta chegar
// por IPC (mensagem 'answer'). Se a execução for abortada, a pergunta é pulada.
export class QuestionBridge {
  private waiting = new Map<string, Resolver>();

  constructor(private send: (message: QuestionMessage) => void) {}

  ask(questions: AskedQuestion[], signal: AbortSignal): Promise<QuestionReply> {
    return new Promise(resolve => {
      const questionId = uuidv4();
      const finish: Resolver = reply => {
        this.waiting.delete(questionId);
        resolve(reply);
      };
      this.waiting.set(questionId, finish);
      signal.addEventListener('abort', () => finish(SKIPPED_REPLY), {once: true});
      this.send({type: 'question', questionId, questions});
    });
  }

  resolve(questionId: string, reply: QuestionReply): void {
    this.waiting.get(questionId)?.(reply);
  }
}
