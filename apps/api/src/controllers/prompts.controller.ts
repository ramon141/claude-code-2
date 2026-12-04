import {inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import {HttpErrors, Response, RestBindings, del, get, getModelSchemaRef, param, patch, post, requestBody, response} from '@loopback/rest';
import {Prompt, PromptStatus} from '../models';
import {ChatSessionRepository, PromptContextFileRepository, PromptRepository} from '../repositories';
import {
  createPromptSchema,
  patchPromptSchema,
  promptResponseSchema,
  PromptResponse,
  ACTIVE_STATUSES,
  toPromptResponse,
  unprocessablePromptSchema,
} from './prompts.schemas';
import {restoreWorkingTree} from '../queue/gitDiff';
import {detachDependents} from '../pipeline/dependencies';
import {createPrompt} from './prompts.create';
import {updatePrompt} from './prompts.update';
import {CreatePromptBody, PatchPromptBody} from './prompts.types';
import {NOTIFICATION_SERVICE, NotificationService} from '../services/notification.service';
import {EVOLUTION_SERVICE, EvolutionService} from '../services/evolution.service';
import {QueueService, QUEUE_SERVICE_KEY} from '../services/queue.service';
import {CLAUDE_MODELS_SERVICE, ClaudeModelsService} from '../services/claude-models.service';

export type {CreatePromptBody} from './prompts.types';

export class PromptsController {
  constructor(
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(PromptContextFileRepository)
    private contextFileRepo: PromptContextFileRepository,
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @inject(NOTIFICATION_SERVICE) private notificationService: NotificationService,
    @inject(EVOLUTION_SERVICE) private evolutionService: EvolutionService,
    @inject(QUEUE_SERVICE_KEY) private queueService: QueueService,
    @inject(CLAUDE_MODELS_SERVICE) private claudeModelsService: ClaudeModelsService,
  ) {}

  @post('/prompts/execute-drafts')
  @response(200, {description: 'Rascunhos enfileirados', content: {'application/json': {schema: {type: 'object', properties: {queued: {type: 'number'}}}}}})
  async executeDrafts(): Promise<{queued: number}> {
    const drafts = await this.promptRepo.find({where: {status: 'draft' as PromptStatus}, order: ['createdAt ASC', 'id ASC']});
    const seenChats = new Set<string | null>();
    for (const d of drafts) {
      const isSessionStart = !seenChats.has(d.chatName);
      if (isSessionStart && d.chatName) seenChats.add(d.chatName);
      await this.promptRepo.updateById(d.id, {status: 'queued' as PromptStatus, isSessionStart});
      this.notificationService.notify({event: 'prompt:updated', promptId: d.id, chatName: d.chatName ?? null, status: 'queued', output: '', inputTokens: null, outputTokens: null});
    }
    void this.queueService.triggerIteration();
    return {queued: drafts.length};
  }

  @post('/prompts')
  @response(201, {
    description: 'Prompt criado',
    content: {'application/json': {schema: promptResponseSchema}},
  })
  @response(422, {description: 'Dados inválidos ou pasta indisponível', content: {'application/json': {schema: unprocessablePromptSchema}}})
  async create(
    @requestBody({content: {'application/json': {schema: createPromptSchema}}})
    body: CreatePromptBody,
    @inject(RestBindings.Http.RESPONSE) res: Response,
  ): Promise<PromptResponse> {
    res.status(201);
    const deps = {promptRepo: this.promptRepo, contextFileRepo: this.contextFileRepo, chatSessionRepo: this.chatSessionRepo, claudeModelsService: this.claudeModelsService};
    const prompt = await createPrompt(deps, body);
    this.queueService.triggerIteration();
    return toPromptResponse(prompt, body.contextFiles ?? []);
  }

  @get('/prompts')
  @response(200, {
    description: 'Lista de prompts',
    content: {
      'application/json': {
        schema: {type: 'array', items: getModelSchemaRef(Prompt)},
      },
    },
  })
  async find(
    @param.query.string('status') status?: string,
    @param.query.string('sessionId') sessionId?: string,
    @param.query.number('limit') limit = 50,
    @param.query.number('offset') offset = 0,
    @param.query.string('orderBy') orderBy?: string,
  ): Promise<PromptResponse[]> {
    const where: Record<string, string | number | {inq: string[]}> = {};
    if (status) {
      const statuses = status.split(',').map(s => s.trim()).filter(Boolean);
      where.status = statuses.length === 1 ? statuses[0] : {inq: statuses};
    }
    if (sessionId) where.sessionId = sessionId;

    const order = orderBy === 'priority' ? ['priority ASC'] : ['createdAt ASC'];
    const prompts = await this.promptRepo.find({
      where, order, limit, skip: offset, include: ['contextFiles'],
    });
    return prompts.map(prompt => toPromptResponse(prompt, prompt.contextFiles));
  }

  @get('/prompts/next')
  @response(200, {
    description: 'Próximo prompt da fila',
    content: {'application/json': {schema: promptResponseSchema}},
  })
  async next(): Promise<PromptResponse> {
    const prompt = await this.promptRepo.findNextQueued();
    if (!prompt) throw new HttpErrors.NotFound('Queue is empty');

    const files = await this.contextFileRepo.find({where: {promptId: prompt.id}});
    return toPromptResponse(prompt, files);
  }

  @get('/prompts/{id}')
  @response(200, {
    description: 'Prompt por id',
    content: {'application/json': {schema: promptResponseSchema}},
  })
  async findById(@param.path.number('id') id: number): Promise<PromptResponse> {
    const prompt = await this.promptRepo
      .findById(id, {include: ['contextFiles']})
      .catch(() => null);
    if (!prompt) throw new HttpErrors.NotFound(`Prompt ${id} not found`);
    return toPromptResponse(prompt, prompt.contextFiles);
  }

  @patch('/prompts/{id}')
  @response(200, {
    description: 'Prompt atualizado',
    content: {'application/json': {schema: promptResponseSchema}},
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({content: {'application/json': {schema: patchPromptSchema}}})
    body: PatchPromptBody,
  ): Promise<PromptResponse> {
    const deps = {promptRepo: this.promptRepo, notificationService: this.notificationService, evolutionService: this.evolutionService, queueService: this.queueService};
    const updated = await updatePrompt(deps, id, body);
    return toPromptResponse(updated, updated.contextFiles);
  }

  @del('/prompts/{id}')
  @response(204, {description: 'Prompt deletado'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    const prompt = await this.promptRepo.findById(id).catch(() => null);
    if (!prompt) throw new HttpErrors.NotFound(`Prompt ${id} not found`);
    if (ACTIVE_STATUSES.includes(prompt.status)) {
      throw new HttpErrors.UnprocessableEntity(
        `Prompt com status "${prompt.status}" não pode ser deletado`,
      );
    }
    await detachDependents(this.promptRepo, prompt);
    await this.contextFileRepo.deleteAll({promptId: id});
    await this.promptRepo.deleteById(id);
  }

  @post('/prompts/{id}/restore')
  @response(204, {description: 'Working tree restaurado para o estado antes do prompt'})
  async restorePrompt(@param.path.number('id') id: number): Promise<void> {
    const prompt = await this.promptRepo.findById(id).catch(() => null);
    if (!prompt) throw new HttpErrors.NotFound(`Prompt ${id} not found`);
    if (!prompt.baseRef) throw new HttpErrors.UnprocessableEntity(`Prompt ${id} não possui snapshot para restaurar`);
    await restoreWorkingTree(prompt.workingDirectory, prompt.baseRef);
  }
}
