import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs';
import {repository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {HttpErrors, Response, RestBindings, del, get, param, patch, post, requestBody, response} from '@loopback/rest';
import {ChatSession, Project, PromptWithRelations, PromptContextFile} from '../models';
import {ChatSessionRepository, ProjectRepository, PromptContextFileRepository, PromptRepository} from '../repositories';
import {SqliteDataSource} from '../datasources';
import {
  ChatSessionResponse,
  ChatPromptSummary,
  ChatSearchResult,
  chatSessionResponseSchema,
  chatPromptSummarySchema,
  chatSearchResultSchema,
} from './chat-sessions.schemas';
import {searchChats} from './chat-search';
import {resolveAutoName} from '../services/chat-rename';

function detectGit(workDir: string): boolean {
  try {
    let dir = workDir
    for (let i = 0; i < 10; i++) {
      if (fs.existsSync(path.join(dir, '.git'))) return true
      const parent = path.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
    return false
  } catch {
    return false
  }
}

export class ChatSessionsController {
  constructor(
    @repository(ChatSessionRepository)
    private chatSessionRepo: ChatSessionRepository,
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(ProjectRepository) private projectRepo: ProjectRepository,
    @repository(PromptContextFileRepository)
    private contextFileRepo: PromptContextFileRepository,
    @inject('datasources.sqlite') private db: SqliteDataSource,
  ) {}

  @post('/chat-sessions')
  @response(201, {description: 'ChatSession criada', content: {'application/json': {schema: chatSessionResponseSchema}}})
  async create(
    @requestBody({content: {'application/json': {schema: {type: 'object', required: ['projectId'], additionalProperties: false, properties: {chatName: {type: 'string'}, projectId: {type: 'number'}, sessionId: {type: 'string', nullable: true}}}}}})
    body: {chatName?: string; projectId: number; sessionId?: string | null},
    @inject(RestBindings.Http.RESPONSE) res: Response,
  ): Promise<ChatSessionResponse> {
    res.status(201);
    const project = await this.requireProject(body.projectId);
    const isAutoName = !body.chatName;
    const chatName = body.chatName ?? (await resolveAutoName(this.chatSessionRepo, body.sessionId ?? null));
    const existing = await this.chatSessionRepo.findOne({where: {chatName}});
    if (existing) throw new HttpErrors.UnprocessableEntity(`chatName "${chatName}" already exists`);
    const session = await this.chatSessionRepo.create(
      new ChatSession({chatName, isAutoName, projectId: body.projectId, sessionId: body.sessionId ?? null, totalPrompts: 0, lastUsed: null, createdAt: new Date().toISOString()}),
    );
    return this.toResponse(session, project);
  }

  @get('/chat-sessions/verify-session')
  @response(200, {description: 'Verifica se session_id existe no projeto', content: {'application/json': {schema: {type: 'object', properties: {exists: {type: 'boolean'}}}}}})
  async verifySession(
    @param.query.string('sessionId') sessionId: string,
    @param.query.string('workDir') workDir: string,
  ): Promise<{exists: boolean}> {
    if (!sessionId || !workDir) throw new HttpErrors.BadRequest('sessionId e workDir são obrigatórios');
    const sanitized = workDir.replace(/\//g, '-');
    const filePath = path.join(os.homedir(), '.claude', 'projects', sanitized, `${sessionId}.jsonl`);
    return {exists: fs.existsSync(filePath)};
  }

  @get('/chat-sessions/search')
  @response(200, {description: 'Busca global em chats e prompts', content: {'application/json': {schema: {type: 'array', items: chatSearchResultSchema}}}})
  async search(
    @param.query.string('q') q: string,
    @param.query.string('projectIds') projectIds?: string,
  ): Promise<ChatSearchResult[]> {
    const deps = {db: this.db, chatSessionRepo: this.chatSessionRepo, projectRepo: this.projectRepo};
    return searchChats(deps, q, projectIds);
  }

  @patch('/chat-sessions/{chatName}/session-id')
  @response(200, {description: 'sessionId atualizado', content: {'application/json': {schema: chatSessionResponseSchema}}})
  async updateSessionId(
    @param.path.string('chatName') chatName: string,
    @requestBody({content: {'application/json': {schema: {type: 'object', required: ['sessionId'], additionalProperties: false, properties: {sessionId: {type: 'string'}}}}}})
    body: {sessionId: string},
  ): Promise<ChatSessionResponse> {
    const session = await this.requireSession(chatName);
    await this.chatSessionRepo.updateById(session.id, {sessionId: body.sessionId});
    const updated = await this.chatSessionRepo.findById(session.id);
    const project = await this.requireProject(updated.projectId);
    return this.toResponse(updated, project);
  }

  @get('/chat-sessions')
  @response(200, {description: 'Lista de chat sessions', content: {'application/json': {schema: {type: 'array', items: chatSessionResponseSchema}}}})
  async find(): Promise<ChatSessionResponse[]> {
    const sessions = await this.chatSessionRepo.find({order: ['createdAt DESC']});
    const projectIds = [...new Set(sessions.map(s => s.projectId))];
    const [projects, pendingRows] = await Promise.all([
      this.projectRepo.find({where: {id: {inq: projectIds}}}),
      this.db.execute(
        `SELECT DISTINCT chat_name FROM prompts WHERE status IN ('queued', 'executing') AND chat_name IS NOT NULL`,
        [],
      ) as Promise<{chat_name: string}[]>,
    ]);
    const projectMap = new Map(projects.map(p => [p.id, p]));
    const pendingSet = new Set((pendingRows).map((r: {chat_name: string}) => r.chat_name));
    return sessions.map(s => this.toResponse(s, projectMap.get(s.projectId)!, pendingSet.has(s.chatName)));
  }

  @get('/chat-sessions/{chatName}')
  @response(200, {description: 'ChatSession por chatName', content: {'application/json': {schema: chatSessionResponseSchema}}})
  async findByChatName(@param.path.string('chatName') chatName: string): Promise<ChatSessionResponse> {
    const session = await this.requireSession(chatName);
    const project = await this.requireProject(session.projectId);
    return this.toResponse(session, project);
  }

  @get('/chat-sessions/{chatName}/prompts')
  @response(200, {description: 'Histórico de prompts da sessão', content: {'application/json': {schema: {type: 'array', items: chatPromptSummarySchema}}}})
  async getPrompts(@param.path.string('chatName') chatName: string): Promise<ChatPromptSummary[]> {
    const session = await this.requireSession(chatName);
    const prompts = await this.promptRepo.find({where: {chatName: session.chatName}, order: ['createdAt ASC'], include: ['contextFiles']});
    return prompts.map((p: PromptWithRelations) => ({
      id: p.id, content: p.content, status: p.status, output: p.output, diff: p.diff ?? null, baseRef: p.baseRef ?? null, createdAt: p.createdAt,
      lastExecuted: p.lastExecuted, contextFiles: (p.contextFiles ?? []).map((f: PromptContextFile) => f.filePath),
      waitForPromptId: p.waitForPromptId ?? null, useWaitResponse: p.useWaitResponse ?? false,
      inputTokens: p.inputTokens ?? null, outputTokens: p.outputTokens ?? null,
    }));
  }

  @patch('/chat-sessions/{chatName}/last-used')
  @response(200, {description: 'Atualiza lastUsed e incrementa totalPrompts', content: {'application/json': {schema: chatSessionResponseSchema}}})
  async updateLastUsed(@param.path.string('chatName') chatName: string): Promise<ChatSessionResponse> {
    const session = await this.requireSession(chatName);
    await this.chatSessionRepo.updateById(session.id, {totalPrompts: (session.totalPrompts ?? 0) + 1, lastUsed: new Date().toISOString()});
    const updated = await this.chatSessionRepo.findById(session.id);
    const project = await this.requireProject(updated.projectId);
    return this.toResponse(updated, project);
  }

  @del('/chat-sessions/{chatName}')
  @response(204, {description: 'ChatSession e prompts deletados'})
  async deleteByChatName(@param.path.string('chatName') chatName: string): Promise<void> {
    const session = await this.requireSession(chatName);
    const prompts = await this.promptRepo.find({where: {chatName}});
    for (const prompt of prompts) await this.contextFileRepo.deleteAll({promptId: prompt.id});
    const promptIds = prompts.map(p => p.id);
    if (promptIds.length > 0) await this.promptRepo.deleteAll({id: {inq: promptIds}});
    await this.chatSessionRepo.deleteById(session.id);
  }

  private async requireSession(chatName: string): Promise<ChatSession> {
    const session = await this.chatSessionRepo.findOne({where: {chatName}});
    if (!session) throw new HttpErrors.NotFound(`ChatSession "${chatName}" not found`);
    return session;
  }

  private async requireProject(projectId: number): Promise<Project> {
    const project = await this.projectRepo.findById(projectId).catch(() => null);
    if (!project) throw new HttpErrors.UnprocessableEntity(`Project ${projectId} not found`);
    return project;
  }

  private toResponse(session: ChatSession, project: Project, hasPendingPrompts = false): ChatSessionResponse {
    return {id: session.id, chatName: session.chatName, isAutoName: Boolean(session.isAutoName), sessionId: session.sessionId, projectId: session.projectId, projectName: project.name, workingDirectory: project.workDir, totalPrompts: session.totalPrompts, lastUsed: session.lastUsed, createdAt: session.createdAt, hasPendingPrompts, hasGit: detectGit(project.workDir)};
  }
}
