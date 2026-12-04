import {expect, sinon} from '@loopback/testlab';
import {ProjectCategory} from '../../../models';
import {mockProject, mockRes} from './fixtures';
import {useProjects} from './projects.setup';

describe('ProjectsController (unit) create', () => {
  const t = useProjects();
  beforeEach(() => {
    t.categoryRepo.findById.resolves(new ProjectCategory({id: 1, name: 'Trabalho', color: '#3B9EDB'}));
  });

  it('lança 422 se a categoria não existe', async () => {
    t.categoryRepo.findById.rejects(new Error('not found'));

    await expect(
      t.controller.create({name: 'My Project', workDir: '/dir', categoryId: 99}, mockRes),
    ).to.be.rejectedWith(/Categoria 99/);
  });

  it('lança 422 se projeto com mesmo nome já existe', async () => {
    t.projectRepo.findOne.resolves(mockProject());

    await expect(
      t.controller.create({name: 'My Project', workDir: '/dir', categoryId: 1}, mockRes),
    ).to.be.rejectedWith(/already exists/);
  });

  it('cria projeto quando nome não existe', async () => {
    t.projectRepo.findOne.resolves(null);
    t.projectRepo.create.resolves(mockProject());

    const result = await t.controller.create({name: 'My Project', workDir: '/dir', categoryId: 1}, mockRes);

    expect(result).to.containEql({id: 10, name: 'My Project'});
  });
});

describe('ProjectsController (unit) findById', () => {
  const t = useProjects();
  it('lança 404 se projeto não encontrado', async () => {
    t.projectRepo.findById.rejects(new Error('Not found'));

    await expect(t.controller.findById(99)).to.be.rejectedWith(/not found/);
  });

  it('retorna projeto', async () => {
    t.projectRepo.findById.resolves(mockProject());

    const result = await t.controller.findById(10);

    expect(result).to.containEql({id: 10});
  });
});

describe('ProjectsController (unit) updateById', () => {
  const t = useProjects();
  it('lança 404 se projeto não existe ao atualizar', async () => {
    t.projectRepo.findById.rejects(new Error('Not found'));

    await expect(
      t.controller.updateById(99, {name: 'New Name'}),
    ).to.be.rejectedWith(/not found/);
  });

  it('atualiza e retorna projeto', async () => {
    const updated = mockProject({name: 'New Name'});
    t.projectRepo.findById.onFirstCall().resolves(mockProject());
    t.projectRepo.updateById.resolves();
    t.projectRepo.findById.onSecondCall().resolves(updated);

    const result = await t.controller.updateById(10, {name: 'New Name'});

    expect(result).to.containEql({name: 'New Name'});
  });
});

describe('ProjectsController (unit) deleteById', () => {
  const t = useProjects();
  it('lança 404 se projeto não existe ao deletar', async () => {
    t.projectRepo.findById.rejects(new Error('Not found'));

    await expect(t.controller.deleteById(99)).to.be.rejectedWith(/not found/);
  });

  it('deleta projeto', async () => {
    t.projectRepo.findById.resolves(mockProject());
    t.projectRepo.deleteById.resolves();

    await t.controller.deleteById(10);

    sinon.assert.calledWith(t.projectRepo.deleteById, 10);
  });
});
