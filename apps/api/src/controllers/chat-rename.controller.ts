import {inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import {HttpErrors, param, patch, requestBody, response, SchemaObject} from '@loopback/rest';
import {ChatSession} from '../models';
import {ChatSessionRepository, PromptRepository} from '../repositories';
import {MAX_CHAT_NAME_LENGTH, MIN_CHAT_NAME_LENGTH, sanitizeName} from '../services/chat-name';
import {renameChat} from '../services/chat-rename';
import {QUEUE_SERVICE_KEY, QueueService} from '../services/queue.service';
import {OK, okSpec} from './controller.helpers';

const renameBodySchema: SchemaObject = {
  type: 'object',
  required: ['newName'],
  additionalProperties: false,
  properties: {newName: {type: 'string', minLength: MIN_CHAT_NAME_LENGTH, maxLength: MAX_CHAT_NAME_LENGTH}},
};

const renameResultSchema: SchemaObject = {
  type: 'object',
  required: ['chatName'],
  properties: {chatName: {type: 'string'}},
};

const INVALID_NAME_MESSAGE = 'Nome inválido: não use / \\ ? # %';

interface RenameResult {
  chatName: string;
}

export class ChatRenameController {
  constructor(
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @inject(QUEUE_SERVICE_KEY) private queueService: QueueService,
  ) {}

  @patch('/chat-sessions/{chatName}/name')
  @response(OK, okSpec('Chat renomeado', renameResultSchema))
  async rename(
    @param.path.string('chatName') chatName: string,
    @requestBody({content: {'application/json': {schema: renameBodySchema}}}) body: {newName: string},
  ): Promise<RenameResult> {
    const session = await this.requireSession(chatName);
    const newName = body.newName.trim();
    await this.assertAvailable(session, newName);
    const repos = {chatSessionRepo: this.chatSessionRepo, promptRepo: this.promptRepo};
    await this.queueService.renameChat(chatName, newName, () => renameChat(repos, session, newName, false));
    return {chatName: newName};
  }

  private async requireSession(chatName: string): Promise<ChatSession> {
    const session = await this.chatSessionRepo.findOne({where: {chatName}});
    if (!session) throw new HttpErrors.NotFound(`ChatSession "${chatName}" not found`);
    return session;
  }

  private async assertAvailable(session: ChatSession, newName: string): Promise<void> {
    if (newName.length < MIN_CHAT_NAME_LENGTH || sanitizeName(newName) !== newName) {
      throw new HttpErrors.UnprocessableEntity(INVALID_NAME_MESSAGE);
    }
    const existing = await this.chatSessionRepo.findOne({where: {chatName: newName}});
    if (existing && existing.id !== session.id) {
      throw new HttpErrors.UnprocessableEntity(`Um chat com o nome "${newName}" já existe`);
    }
  }
}
