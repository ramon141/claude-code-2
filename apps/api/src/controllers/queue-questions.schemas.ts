import type {SchemaObject} from '@loopback/rest';
import type {PendingQuestion} from '../queue/question.types';

const TYPE_OBJECT = 'object';
const TYPE_ARRAY = 'array';
const TYPE_BOOLEAN = 'boolean';
const TYPE_STRING = 'string';

export const ANSWER_MAX_CHARS = 2000;

export type QuestionAnswerBody = {
  questionId: string;
  skipped: boolean;
  answers: Record<string, string>;
};

export type QuestionAnswerResult = {success: boolean};

const questionOptionSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'QuestionOption',
  required: ['label', 'description'],
  properties: {
    label: {type: TYPE_STRING},
    description: {type: TYPE_STRING},
    preview: {type: TYPE_STRING},
  },
};

const askedQuestionSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'AskedQuestion',
  required: ['question', 'header', 'options', 'multiSelect'],
  properties: {
    question: {type: TYPE_STRING},
    header: {type: TYPE_STRING},
    multiSelect: {type: TYPE_BOOLEAN},
    options: {type: TYPE_ARRAY, items: questionOptionSchema},
  },
};

const pendingQuestionSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'PendingQuestion',
  required: ['promptId', 'questionId', 'questions', 'askedAt'],
  properties: {
    promptId: {type: TYPE_STRING},
    questionId: {type: TYPE_STRING},
    askedAt: {type: TYPE_STRING},
    questions: {type: TYPE_ARRAY, items: askedQuestionSchema},
  },
};

export const pendingQuestionListSchema: SchemaObject = {
  type: TYPE_ARRAY,
  items: pendingQuestionSchema,
};

export const questionAnswerBodySchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'QuestionAnswerBody',
  required: ['questionId', 'skipped', 'answers'],
  additionalProperties: false,
  properties: {
    questionId: {type: TYPE_STRING},
    skipped: {type: TYPE_BOOLEAN},
    answers: {type: TYPE_OBJECT, additionalProperties: {type: TYPE_STRING, maxLength: ANSWER_MAX_CHARS}},
  },
};

export const questionAnswerResultSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'QuestionAnswerResult',
  required: ['success'],
  properties: {success: {type: TYPE_BOOLEAN}},
};

export type PendingQuestionList = PendingQuestion[];
