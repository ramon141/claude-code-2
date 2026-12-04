import {HttpErrors} from '@loopback/rest';
import {Prompt, PromptContextFile, PromptStatus} from '../models';
import {ChatSessionRepository, PromptContextFileRepository, PromptRepository} from '../repositories';
import {ClaudeModelsService} from '../services/claude-models.service';
import {assertWorkingDirectoryAvailable, validateClaudeModel, validateFilePath, validateSessionId, validateWorkingDirectory} from './prompts.validators';
import {CreatePromptBody} from './prompts.types';

const DRAFT_STATUS = 'draft';
const DEFAULT_STATUS = 'queued';

export interface CreatePromptDeps {
  promptRepo: PromptRepository;
  contextFileRepo: PromptContextFileRepository;
  chatSessionRepo: ChatSessionRepository;
  claudeModelsService: ClaudeModelsService;
}

async function validateInput(deps: CreatePromptDeps, body: CreatePromptBody): Promise<void> {
  const workingDirectory = body.workingDirectory ?? '';
  validateWorkingDirectory(workingDirectory);
  assertWorkingDirectoryAvailable(workingDirectory);
  const models = await deps.claudeModelsService.list();
  validateClaudeModel(body.claudeModel ?? null, models.map(m => m.id));
  validateSessionId(body.sessionId);
  (body.contextFiles ?? []).forEach(f => validateFilePath(f, workingDirectory));
}

async function assertChatExists(deps: CreatePromptDeps, chatName: string | null): Promise<void> {
  if (chatName === null) return;
  const session = await deps.chatSessionRepo.findOne({where: {chatName}});
  if (!session) throw new HttpErrors.UnprocessableEntity(`ChatSession "${chatName}" not found`);
}

async function assertDependency(deps: CreatePromptDeps, waitForPromptId: number | null, chatName: string | null): Promise<void> {
  if (waitForPromptId === null) return;
  const dependency = await deps.promptRepo.findById(waitForPromptId).catch(() => null);
  if (!dependency) throw new HttpErrors.UnprocessableEntity(`Prompt ${waitForPromptId} não encontrado`);
  if (chatName !== null && dependency.chatName === chatName) {
    throw new HttpErrors.UnprocessableEntity('waitForPromptId deve ser de outro chat');
  }
}

async function inferIsSessionStart(deps: CreatePromptDeps, chatName: string | null): Promise<boolean> {
  if (!chatName) return true;
  const existing = await deps.promptRepo.findOne({where: {chatName}});
  return existing === null;
}

function buildPrompt(body: CreatePromptBody, isSessionStart: boolean): Prompt {
  const {contextFiles: _files, status, chatName = null, claudeModel = null, waitForPromptId = null, useWaitResponse = false, ...data} = body;
  return new Prompt({
    ...data,
    chatName, claudeModel, waitForPromptId, useWaitResponse,
    status: (status ?? DEFAULT_STATUS) as PromptStatus,
    isSessionStart: status === DRAFT_STATUS ? false : isSessionStart,
    retryCount: 0,
    output: '',
    createdAt: new Date().toISOString(),
    lastExecuted: null,
    rateLimitedAt: null,
    resetTime: null,
  });
}

export async function createPrompt(deps: CreatePromptDeps, body: CreatePromptBody): Promise<Prompt> {
  const chatName = body.chatName ?? null;
  await validateInput(deps, body);
  await assertChatExists(deps, chatName);
  await assertDependency(deps, body.waitForPromptId ?? null, chatName);
  const isSessionStart = await inferIsSessionStart(deps, chatName);
  const prompt = await deps.promptRepo.create(buildPrompt(body, isSessionStart));
  await Promise.all(
    (body.contextFiles ?? []).map(filePath => deps.contextFileRepo.create(new PromptContextFile({promptId: prompt.id, filePath}))),
  );
  return prompt;
}
