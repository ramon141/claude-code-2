import {expect, sinon} from '@loopback/testlab';
import {ChatSession} from '../../../models';
import {mockPrompt, mockRes} from './fixtures';
import {baseBody, usePrompts} from './prompts.setup';

describe('PromptsController (unit) create', () => {
  const t = usePrompts();
  it('lança 422 se chatName não existe', async () => {
    t.chatSessionRepo.findOne.resolves(null);

    await expect(
      t.controller.create(baseBody({chatName: 'non-existent'}), mockRes),
    ).to.be.rejectedWith(/ChatSession.*not found/);
  });

  it('lança 422 se não for possível criar a pasta', async () => {
    const workingDirectory = `${__filename}/pasta`;

    await expect(
      t.controller.create(baseBody({workingDirectory}), mockRes),
    ).to.be.rejectedWith({statusCode: 422, code: 'WORKING_DIRECTORY_UNAVAILABLE'});
  });

  it('cria prompt sem chatName com isSessionStart=true', async () => {
    t.promptRepo.create.resolves(mockPrompt());
    t.promptRepo.findOne.resolves(null);
    t.contextFileRepo.create.resolves();

    const result = await t.controller.create(baseBody(), mockRes);

    expect(result).to.containEql({id: 100, status: 'queued'});
  });

  it('cria prompt com chatName existente', async () => {
    t.chatSessionRepo.findOne.resolves(new ChatSession({id: 1, chatName: 'my-chat'}));
    t.promptRepo.findOne.resolves(null);
    t.promptRepo.create.resolves(mockPrompt({chatName: 'my-chat', isSessionStart: true}));
    t.contextFileRepo.create.resolves();

    const result = await t.controller.create(baseBody({chatName: 'my-chat'}), mockRes);

    expect(result).to.containEql({chatName: 'my-chat'});
  });
});

describe('PromptsController (unit) next', () => {
  const t = usePrompts();
  it('lança 404 quando fila está vazia', async () => {
    t.promptRepo.findNextQueued.resolves(null);

    await expect(t.controller.next()).to.be.rejectedWith(/Queue is empty/);
  });

  it('retorna próximo prompt da fila', async () => {
    t.promptRepo.findNextQueued.resolves(mockPrompt());
    t.contextFileRepo.find.resolves([]);

    const result = await t.controller.next();

    expect(result).to.containEql({id: 100, status: 'queued'});
  });
});

describe('PromptsController (unit) findById', () => {
  const t = usePrompts();
  it('lança 404 se prompt não encontrado', async () => {
    t.promptRepo.findById.rejects(new Error('Not found'));

    await expect(t.controller.findById(999)).to.be.rejectedWith(/not found/);
  });

  it('retorna prompt', async () => {
    t.promptRepo.findById.resolves(mockPrompt());

    const result = await t.controller.findById(100);

    expect(result).to.containEql({id: 100});
  });
});

describe('PromptsController (unit) updateById', () => {
  const t = usePrompts();
  it('lança 404 se prompt não encontrado ao atualizar', async () => {
    t.promptRepo.findById.rejects(new Error('Not found'));

    await expect(
      t.controller.updateById(999, {status: 'completed'}),
    ).to.be.rejectedWith(/not found/);
  });

  it('atualiza prompt e notifica via WebSocket', async () => {
    const updated = mockPrompt({status: 'completed', output: 'done'});
    t.promptRepo.findById.onFirstCall().resolves(mockPrompt());
    t.promptRepo.updateById.resolves();
    t.promptRepo.findById.onSecondCall().resolves(updated);

    await t.controller.updateById(100, {status: 'completed', output: 'done'});

    sinon.assert.calledOnce(t.notificationService.notify);
    sinon.assert.calledWith(
      t.notificationService.notify,
      sinon.match({event: 'prompt:updated', promptId: 100}),
    );
  });
});

describe('PromptsController (unit) deleteById', () => {
  const t = usePrompts();
  it('lança 404 se prompt não existe ao deletar', async () => {
    t.promptRepo.findById.rejects(new Error('Not found'));

    await expect(t.controller.deleteById(999)).to.be.rejectedWith(/not found/);
  });

  it('lança 422 se o prompt está em andamento', async () => {
    t.promptRepo.findById.resolves(mockPrompt({status: 'queued'}));

    await expect(t.controller.deleteById(100)).to.be.rejectedWith(/não pode ser deletado/);
    sinon.assert.notCalled(t.promptRepo.deleteById);
  });

  it('deleta prompt finalizado e seus arquivos de contexto', async () => {
    t.promptRepo.findById.resolves(mockPrompt({status: 'completed'}));
    t.promptRepo.find.resolves([]);

    await t.controller.deleteById(100);

    sinon.assert.calledWith(t.contextFileRepo.deleteAll, {promptId: 100});
    sinon.assert.calledWith(t.promptRepo.deleteById, 100);
  });
});
