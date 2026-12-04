import {expect, sinon} from '@loopback/testlab';
import {Prompt} from '../../../models';
import {CREATED_AT, mockProject, mockRes, mockSession} from './fixtures';
import {useChatSessions} from './chat-sessions.setup';

describe('ChatSessionsController (unit) create', () => {
  const t = useChatSessions();
  it('lança erro se projeto não encontrado', async () => {
    t.projectRepo.findById.rejects(new Error('Not found'));

    await expect(
      t.controller.create({chatName: 'new-chat', projectId: 99}, mockRes),
    ).to.be.rejectedWith(/not found/);
  });

  it('lança 422 se chatName já existe', async () => {
    t.projectRepo.findById.resolves(mockProject());
    t.chatSessionRepo.findOne.resolves(mockSession());

    await expect(
      t.controller.create({chatName: 'my-chat', projectId: 10}, mockRes),
    ).to.be.rejectedWith(/already exists/);
  });

  it('cria sessão quando chatName é único', async () => {
    t.projectRepo.findById.resolves(mockProject());
    t.chatSessionRepo.findOne.resolves(null);
    t.chatSessionRepo.create.resolves(mockSession());

    const result = await t.controller.create({chatName: 'my-chat', projectId: 10}, mockRes);

    expect(result).to.containEql({chatName: 'my-chat', projectId: 10});
    expect(result).to.have.property('workingDirectory').equal('/home/user/project');
  });
});

describe('ChatSessionsController (unit) find', () => {
  const t = useChatSessions();
  it('retorna sessões com informações do projeto', async () => {
    t.chatSessionRepo.find.resolves([mockSession()]);
    t.projectRepo.find.resolves([mockProject()]);

    const result = await t.controller.find();

    expect(result).to.have.length(1);
    expect(result[0]).to.containEql({chatName: 'my-chat', workingDirectory: '/home/user/project'});
  });

  it('retorna lista vazia quando não há sessões', async () => {
    t.chatSessionRepo.find.resolves([]);
    t.projectRepo.find.resolves([]);

    const result = await t.controller.find();

    expect(result).to.be.empty();
  });
});

describe('ChatSessionsController (unit) findByChatName', () => {
  const t = useChatSessions();
  it('lança 404 se sessão não encontrada', async () => {
    t.chatSessionRepo.findOne.resolves(null);

    await expect(t.controller.findByChatName('non-existent')).to.be.rejectedWith(/not found/);
  });

  it('retorna sessão existente', async () => {
    t.chatSessionRepo.findOne.resolves(mockSession());
    t.projectRepo.findById.resolves(mockProject());

    const result = await t.controller.findByChatName('my-chat');

    expect(result).to.containEql({chatName: 'my-chat'});
  });
});

describe('ChatSessionsController (unit) deleteByChatName', () => {
  const t = useChatSessions();
  it('lança 404 se sessão não encontrada', async () => {
    t.chatSessionRepo.findOne.resolves(null);

    await expect(t.controller.deleteByChatName('non-existent')).to.be.rejectedWith(/not found/);
  });

  it('deleta sessão existente', async () => {
    t.chatSessionRepo.findOne.resolves(mockSession());
    t.chatSessionRepo.deleteById.resolves();
    t.promptRepo.find.resolves([]);

    await t.controller.deleteByChatName('my-chat');

    sinon.assert.calledWith(t.chatSessionRepo.deleteById, 20);
  });
});

describe('ChatSessionsController (unit) getPrompts', () => {
  const t = useChatSessions();
  it('retorna histórico de prompts da sessão', async () => {
    t.chatSessionRepo.findOne.resolves(mockSession());
    t.promptRepo.find.resolves([
      new Prompt({
        id: 1, content: 'test', status: 'completed', output: 'result',
        createdAt: '2024-01-01T00:00:00.000Z', lastExecuted: null,
        workingDirectory: '/dir', priority: 0, maxRetries: 3,
        retryCount: 0, estimatedTokens: null, sessionId: null,
        chatName: 'my-chat', isSessionStart: true, rateLimitedAt: null, resetTime: null,
      }),
    ]);

    const result = await t.controller.getPrompts('my-chat');

    expect(result).to.have.length(1);
    expect(result[0]).to.containEql({id: 1, content: 'test', status: 'completed'});
  });
});
