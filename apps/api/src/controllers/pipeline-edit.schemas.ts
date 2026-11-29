import {SchemaObject} from '@loopback/rest';
import {EditStep, PipelineChange} from '../pipeline/pipelineEdit.types';
import {MAX_EDIT_STEPS} from '../pipeline/pipelineEditPrompt';

const INSTRUCTION_MAX_LENGTH = 100_000;

export type PlanEditBody = {instruction: string};

export type PlanEditResponse = {
  summary: string;
  draftIds: number[];
  resumedSession: boolean;
  steps: EditStep[];
  changes: PipelineChange[];
};

export type ApplyEditBody = {draftIds: number[]; steps: EditStep[]};

export type ApplyEditResponse = {createdChats: string[]};

const idList: SchemaObject = {type: 'array', items: {type: 'number'}};

const editStepSchema: SchemaObject = {
  type: 'object',
  required: ['key', 'projectId', 'chatName', 'useWaitResponse'],
  additionalProperties: false,
  properties: {
    key: {type: 'string'},
    id: {type: 'number', nullable: true},
    projectId: {type: 'number'},
    chatName: {type: 'string'},
    content: {type: 'string', nullable: true},
    dependsOn: {type: 'string', nullable: true},
    useWaitResponse: {type: 'boolean'},
  },
};

const stepList: SchemaObject = {type: 'array', maxItems: MAX_EDIT_STEPS, items: editStepSchema};

const changeSchema: SchemaObject = {
  type: 'object',
  required: ['kind', 'title'],
  properties: {
    kind: {type: 'string', enum: ['add', 'update', 'remove', 'relink', 'move']},
    title: {type: 'string'},
    content: {type: 'string', nullable: true},
  },
};

export const planEditBodySchema: SchemaObject = {
  type: 'object',
  required: ['instruction'],
  additionalProperties: false,
  properties: {instruction: {type: 'string', minLength: 1, maxLength: INSTRUCTION_MAX_LENGTH}},
};

export const planEditResponseSchema: SchemaObject = {
  type: 'object',
  required: ['summary', 'draftIds', 'resumedSession', 'steps', 'changes'],
  properties: {summary: {type: 'string'}, draftIds: idList, resumedSession: {type: 'boolean'}, steps: stepList, changes: {type: 'array', items: changeSchema}},
};

export const applyEditBodySchema: SchemaObject = {
  type: 'object',
  required: ['draftIds', 'steps'],
  additionalProperties: false,
  properties: {draftIds: idList, steps: stepList},
};

export const applyEditResponseSchema: SchemaObject = {
  type: 'object',
  required: ['createdChats'],
  properties: {createdChats: {type: 'array', items: {type: 'string'}}},
};
