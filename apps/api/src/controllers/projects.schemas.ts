import {SchemaObject} from '@loopback/rest';

export type CreateProjectBody = {name: string; workDir: string; memory?: string | null; categoryId: number};
export type PatchProjectBody = {name?: string; workDir?: string; memory?: string | null; categoryId?: number};

const PROJECT_PROPERTIES: SchemaObject['properties'] = {
  name: {type: 'string'},
  workDir: {type: 'string'},
  memory: {type: 'string', nullable: true},
  categoryId: {type: 'number'},
};

export const createProjectSchema: SchemaObject = {
  type: 'object',
  required: ['name', 'workDir', 'categoryId'],
  additionalProperties: false,
  properties: PROJECT_PROPERTIES,
};

export const patchProjectSchema: SchemaObject = {
  type: 'object',
  additionalProperties: false,
  properties: PROJECT_PROPERTIES,
};
