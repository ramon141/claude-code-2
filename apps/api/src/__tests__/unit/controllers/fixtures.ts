import {sinon} from '@loopback/testlab';
import {Response} from '@loopback/rest';
import {ChatSession, Project, Prompt} from '../../../models';

export const mockRes = {status: sinon.stub().returnsThis()} as Partial<Response> as Response;
export const CREATED_AT = '2024-01-01T00:00:00.000Z';
export const PROJECT_DIR = '/home/user/project';

export const mockProject = (overrides: Partial<Project> = {}): Project =>
  new Project({id: 10, name: 'My Project', workDir: PROJECT_DIR, memory: null, createdAt: CREATED_AT, ...overrides});

export const mockSession = (overrides: Partial<ChatSession> = {}): ChatSession =>
  new ChatSession({id: 20, chatName: 'my-chat', projectId: 10, sessionId: null, totalPrompts: 0, lastUsed: null, createdAt: CREATED_AT, ...overrides});

export const mockPrompt = (overrides: Partial<Prompt> = {}): Prompt =>
  new Prompt({
    id: 100, content: 'Do something useful', status: 'queued', priority: 0, workingDirectory: PROJECT_DIR,
    maxRetries: 3, retryCount: 0, estimatedTokens: null, sessionId: null, chatName: null, isSessionStart: true,
    output: '', createdAt: CREATED_AT, lastExecuted: null, rateLimitedAt: null, resetTime: null, contextFiles: [],
    ...overrides,
  });
