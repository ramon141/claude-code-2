import {repository} from '@loopback/repository';
import {HttpErrors, Response, RestBindings, SchemaObject, del, get, getModelSchemaRef, param, patch, post, requestBody, response} from '@loopback/rest';
import {inject} from '@loopback/core';
import {ProjectCategory} from '../models';
import {ProjectCategoryRepository, ProjectRepository} from '../repositories';

type CreateCategoryBody = {name: string; color: string};
type PatchCategoryBody = {name?: string; color?: string};

const HEX_COLOR_PATTERN = '^#[0-9a-fA-F]{6}$';
const MIN_NAME_LENGTH = 1;

const NAME_SCHEMA: SchemaObject = {type: 'string', minLength: MIN_NAME_LENGTH};
const COLOR_SCHEMA: SchemaObject = {type: 'string', pattern: HEX_COLOR_PATTERN};

export class ProjectCategoriesController {
  constructor(
    @repository(ProjectCategoryRepository) private categoryRepo: ProjectCategoryRepository,
    @repository(ProjectRepository) private projectRepo: ProjectRepository,
  ) {}

  @post('/project-categories')
  @response(201, {
    description: 'Categoria criada',
    content: {'application/json': {schema: getModelSchemaRef(ProjectCategory)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['name', 'color'],
            additionalProperties: false,
            properties: {name: NAME_SCHEMA, color: COLOR_SCHEMA},
          },
        },
      },
    })
    body: CreateCategoryBody,
    @inject(RestBindings.Http.RESPONSE) res: Response,
  ): Promise<ProjectCategory> {
    const name = body.name.trim();
    await this.assertNameAvailable(name);
    res.status(201);
    return this.categoryRepo.create(
      new ProjectCategory({name, color: body.color, createdAt: new Date().toISOString()}),
    );
  }

  @get('/project-categories')
  @response(200, {
    description: 'Lista de categorias',
    content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(ProjectCategory)}}},
  })
  async find(): Promise<ProjectCategory[]> {
    return this.categoryRepo.find({order: ['name ASC']});
  }

  @patch('/project-categories/{id}')
  @response(200, {
    description: 'Categoria atualizada',
    content: {'application/json': {schema: getModelSchemaRef(ProjectCategory)}},
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {name: NAME_SCHEMA, color: COLOR_SCHEMA},
          },
        },
      },
    })
    body: PatchCategoryBody,
  ): Promise<ProjectCategory> {
    await this.requireCategory(id);
    const update: Partial<ProjectCategory> = {};
    if (body.name !== undefined) {
      update.name = body.name.trim();
      await this.assertNameAvailable(update.name, id);
    }
    if (body.color !== undefined) update.color = body.color;
    await this.categoryRepo.updateById(id, update);
    return this.categoryRepo.findById(id);
  }

  @del('/project-categories/{id}')
  @response(204, {description: 'Categoria deletada (só se nenhum projeto a utiliza)'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    const category = await this.requireCategory(id);
    const {count} = await this.projectRepo.count({categoryId: id});
    if (count > 0) {
      throw new HttpErrors.UnprocessableEntity(
        `Categoria "${category.name}" está em uso por ${count} projeto(s). Mova-os para outra categoria antes de excluir.`,
      );
    }
    await this.categoryRepo.deleteById(id);
  }

  private async requireCategory(id: number): Promise<ProjectCategory> {
    const category = await this.categoryRepo.findById(id).catch(() => null);
    if (!category) throw new HttpErrors.NotFound(`Categoria ${id} não encontrada`);
    return category;
  }

  private async assertNameAvailable(name: string, ignoreId?: number): Promise<void> {
    const existing = await this.categoryRepo.findOne({where: {name}});
    if (existing && existing.id !== ignoreId) {
      throw new HttpErrors.UnprocessableEntity(`Categoria "${name}" já existe`);
    }
  }
}
