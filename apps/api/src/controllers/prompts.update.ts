import {HttpErrors} from '@loopback/rest';
import {Prompt, PromptStatus, PromptWithRelations} from '../models';
import {PromptRepository} from '../repositories';
import {NotificationService} from '../services/notification.service';
import {EvolutionService} from '../services/evolution.service';
import {QueueService} from '../services/queue.service';
import {readConfig} from '../config/app-config';
import {EDITABLE_STATUSES} from './prompts.schemas';
import {PatchPromptBody} from './prompts.types';

const PREVIEW_MAX_CHARS = 200;
const NO_CHAT_LABEL = 'sem chat';
const CANCELLED_STATUS: PromptStatus = 'cancelled';
const REPLY_STATUSES: PromptStatus[] = ['completed', 'failed', 'cancelled', 'rate_limited'];
const NOTIFY_STATUSES: PromptStatus[] = ['completed', 'failed'];
const PATCHABLE_FIELDS: (keyof PatchPromptBody)[] = [
  'content', 'status', 'retryCount', 'lastExecuted', 'rateLimitedAt', 'resetTime',
  'isSessionStart', 'sessionId', 'output', 'waitForPromptId', 'useWaitResponse',
];

export interface UpdatePromptDeps {
  promptRepo: PromptRepository;
  notificationService: NotificationService;
  evolutionService: EvolutionService;
  queueService: QueueService;
}

function copyField<K extends keyof PatchPromptBody>(target: PatchPromptBody, source: PatchPromptBody, key: K): void {
  if (source[key] !== undefined) target[key] = source[key];
}

function buildUpdate(body: PatchPromptBody): PatchPromptBody {
  const update: PatchPromptBody = {};
  PATCHABLE_FIELDS.forEach(field => copyField(update, body, field));
  return update;
}

async function assertEditable(deps: UpdatePromptDeps, id: number, body: PatchPromptBody): Promise<void> {
  const prompt = await deps.promptRepo.findById(id).catch(() => null);
  if (!prompt) throw new HttpErrors.NotFound(`Prompt ${id} not found`);
  if (body.content !== undefined && !EDITABLE_STATUSES.includes(prompt.status)) {
    throw new HttpErrors.UnprocessableEntity(`Prompt com status "${prompt.status}" não pode ser editado`);
  }
}

function sendCompletionNotifications(deps: UpdatePromptDeps, prompt: Prompt): void {
  const cfg = readConfig();
  if (!cfg.notificationsEnabled || cfg.notificationPhones.length === 0) return;
  const chat = prompt.chatName ?? NO_CHAT_LABEL;
  const preview = prompt.content.length > PREVIEW_MAX_CHARS ? `${prompt.content.substring(0, PREVIEW_MAX_CHARS)}…` : prompt.content;
  const message = `O Chat *${chat}* finalizou o prompt:\n\n${preview}`;
  for (const phone of cfg.notificationPhones) {
    deps.evolutionService.sendText(phone, message).catch((err: Error) => {
      console.error(`[evolution] falha ao notificar ${phone}: ${err.message}`);
    });
  }
}

function announceUpdate(deps: UpdatePromptDeps, id: number, prompt: Prompt): void {
  deps.notificationService.notify({
    event: 'prompt:updated',
    promptId: id,
    chatName: prompt.chatName ?? null,
    status: prompt.status,
    output: prompt.output ?? '',
    inputTokens: prompt.inputTokens ?? null,
    outputTokens: prompt.outputTokens ?? null,
  });
  if (prompt.whatsappPhone && REPLY_STATUSES.includes(prompt.status) && prompt.output) {
    deps.evolutionService.sendText(prompt.whatsappPhone, prompt.output).catch(() => {});
  }
  if (NOTIFY_STATUSES.includes(prompt.status)) sendCompletionNotifications(deps, prompt);
}

export async function updatePrompt(deps: UpdatePromptDeps, id: number, body: PatchPromptBody): Promise<PromptWithRelations> {
  await assertEditable(deps, id, body);
  await deps.promptRepo.updateById(id, buildUpdate(body));
  if (body.status === CANCELLED_STATUS) deps.queueService.cancelExecution(String(id));
  const updated = await deps.promptRepo.findById(id, {include: ['contextFiles']});
  announceUpdate(deps, id, updated);
  return updated;
}
