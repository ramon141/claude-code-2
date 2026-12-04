import {sinon} from '@loopback/testlab';
import {ProjectsController} from '../../../controllers/projects.controller';
import {ProjectCategoryRepository, ProjectRepository} from '../../../repositories';

export interface ProjectsContext {
  controller: ProjectsController;
  projectRepo: sinon.SinonStubbedInstance<ProjectRepository>;
  categoryRepo: sinon.SinonStubbedInstance<ProjectCategoryRepository>;
}

function buildContext(): ProjectsContext {
  const projectRepo = sinon.createStubInstance(ProjectRepository);
  const categoryRepo = sinon.createStubInstance(ProjectCategoryRepository);
  return {controller: new ProjectsController(projectRepo, categoryRepo), projectRepo, categoryRepo};
}

// Recria os stubs antes de cada teste; o objeto devolvido é sempre o mesmo.
export function useProjects(): ProjectsContext {
  const context = {} as ProjectsContext;
  beforeEach(() => {
    Object.assign(context, buildContext());
  });
  return context;
}
