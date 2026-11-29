import {SchemaObject} from '@loopback/rest';

const GOAL_MAX_LENGTH = 100_000;
const PROJECTS_MAX_ITEMS = 30;

export type GeneratePipelineBody = {
  goal: string;
  projectIds: number[];
};

export type GeneratePipelineResponse = {
  promptIds: number[];
  createdChats: string[];
};

export const generatePipelineBodySchema: SchemaObject = {
  type: 'object',
  required: ['goal', 'projectIds'],
  additionalProperties: false,
  properties: {
    goal: {type: 'string', minLength: 1, maxLength: GOAL_MAX_LENGTH},
    projectIds: {type: 'array', minItems: 1, maxItems: PROJECTS_MAX_ITEMS, items: {type: 'number'}},
  },
};

export const generatePipelineResponseSchema: SchemaObject = {
  type: 'object',
  required: ['promptIds', 'createdChats'],
  properties: {
    promptIds: {type: 'array', items: {type: 'number'}},
    createdChats: {type: 'array', items: {type: 'string'}},
  },
};
