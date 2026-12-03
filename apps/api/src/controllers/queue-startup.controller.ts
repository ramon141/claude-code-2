import {inject} from '@loopback/core';
import {get, post, requestBody, response} from '@loopback/rest';
import {QUEUE_SERVICE_KEY, QueueService} from '../services/queue.service';
import {OK, jsonBody, okSpec} from './controller.helpers';
import {
  startupDecisionBodySchema,
  startupDecisionResultSchema,
  startupPendingSchema,
} from './queue-startup.schemas';
import type {StartupDecisionBody, StartupDecisionResult, StartupPending} from './queue-startup.schemas';

export class QueueStartupController {
  constructor(@inject(QUEUE_SERVICE_KEY) private queueService: QueueService) {}

  @get('/queue/startup-pending')
  @response(OK, okSpec('Prompts na fila aguardando confirmação de execução', startupPendingSchema))
  async pending(): Promise<StartupPending> {
    if (!this.queueService.isAwaitingStartupDecision) return {awaitingDecision: false, prompts: []};
    const queued = await this.queueService.listStartupPending();
    return {
      awaitingDecision: true,
      prompts: queued.map(p => ({id: Number(p.id), content: p.content, chatName: p.chatName})),
    };
  }

  @post('/queue/startup-decision')
  @response(OK, okSpec('Decisão registrada', startupDecisionResultSchema))
  async decide(
    @requestBody(jsonBody(startupDecisionBodySchema)) body: StartupDecisionBody,
  ): Promise<StartupDecisionResult> {
    await this.queueService.resolveStartupDecision(body.run);
    return {success: true};
  }
}
