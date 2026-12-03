import type {SchemaObject} from '@loopback/rest';

const TYPE_OBJECT = 'object';
const TYPE_BOOLEAN = 'boolean';
const TYPE_NUMBER = 'number';
const TYPE_STRING = 'string';

export type StartupPendingPrompt = {id: number; content: string; chatName: string | null};
export type StartupPending = {awaitingDecision: boolean; prompts: StartupPendingPrompt[]};
export type StartupDecisionBody = {run: boolean};
export type StartupDecisionResult = {success: boolean};

export const startupPendingSchema: SchemaObject = {
  type: TYPE_OBJECT,
  required: ['awaitingDecision', 'prompts'],
  properties: {
    awaitingDecision: {type: TYPE_BOOLEAN},
    prompts: {
      type: 'array',
      items: {
        type: TYPE_OBJECT,
        required: ['id', 'content', 'chatName'],
        properties: {
          id: {type: TYPE_NUMBER},
          content: {type: TYPE_STRING},
          chatName: {type: TYPE_STRING, nullable: true},
        },
      },
    },
  },
};

export const startupDecisionBodySchema: SchemaObject = {
  type: TYPE_OBJECT,
  required: ['run'],
  additionalProperties: false,
  properties: {run: {type: TYPE_BOOLEAN}},
};

export const startupDecisionResultSchema: SchemaObject = {
  type: TYPE_OBJECT,
  required: ['success'],
  properties: {success: {type: TYPE_BOOLEAN}},
};
