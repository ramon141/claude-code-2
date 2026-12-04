import {BindingKey, BindingScope, injectable} from '@loopback/core';
import WebSocket from 'ws';
import {PromptStatus} from '../models';
import type {AskedQuestion} from '../queue/question.types';

export type PromptNotification = {
  event: 'prompt:updated';
  promptId: number;
  chatName: string | null;
  status: PromptStatus;
  output: string;
  inputTokens: number | null;
  outputTokens: number | null;
};

export type SystemWarningNotification = {
  event: 'system:warning';
  message: string;
};

export type QuestionAskedNotification = {
  event: 'prompt:question';
  promptId: number;
  chatName: string | null;
  questionId: string;
  questions: AskedQuestion[];
};

export type QuestionResolvedNotification = {
  event: 'prompt:question-resolved';
  promptId: number;
  chatName: string | null;
  questionId: string;
};

export type Notification =
  | PromptNotification
  | SystemWarningNotification
  | QuestionAskedNotification
  | QuestionResolvedNotification;

export const NOTIFICATION_SERVICE = BindingKey.create<NotificationService>(
  'services.NotificationService',
);

// Trechos da saída em andamento chegam várias vezes por segundo: não vão para o log.
function isPartialOutput(payload: Notification): boolean {
  return payload.event === 'prompt:updated' && payload.status === 'executing' && payload.output !== '';
}

@injectable({scope: BindingScope.SINGLETON})
export class NotificationService {
  private connections = new Set<WebSocket>();

  addConnection(ws: WebSocket): void {
    this.connections.add(ws);
    ws.on('close', () => this.connections.delete(ws));
  }

  notify(payload: Notification): void {
    const message = JSON.stringify(payload);
    let sent = 0;
    this.connections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
        sent++;
      }
    });
    if (isPartialOutput(payload)) return;
    if (payload.event === 'prompt:updated') {
      console.log(`[ws] promptId=${payload.promptId} status=${payload.status} clients=${sent}`);
    } else if (payload.event === 'system:warning') {
      console.log(`[ws] system:warning clients=${sent}`);
    } else {
      console.log(`[ws] ${payload.event} promptId=${payload.promptId} clients=${sent}`);
    }
  }
}
