import {SchemaObject} from '@loopback/rest';

const TYPE_STRING = 'string';
const TYPE_BOOLEAN = 'boolean';

export type NgrokWebhookBody = {
  url: string;
  token: string;
  instanceName: string;
};

export type NgrokWebhookResult = {
  webhookUrl: string;
};

export type NgrokToggleBody = {
  enabled: boolean;
  domain?: string;
  authToken?: string;
};

export type NgrokUrlResult = {
  url: string | null;
};

export const ngrokWebhookSchema: SchemaObject = {
  type: 'object',
  required: ['url', 'token', 'instanceName'],
  properties: {
    url: {type: TYPE_STRING},
    token: {type: TYPE_STRING},
    instanceName: {type: TYPE_STRING},
  },
};

export const ngrokWebhookResultSchema: SchemaObject = {
  type: 'object',
  required: ['webhookUrl'],
  properties: {
    webhookUrl: {type: TYPE_STRING},
  },
};

export const ngrokToggleSchema: SchemaObject = {
  type: 'object',
  required: ['enabled'],
  properties: {
    enabled: {type: TYPE_BOOLEAN},
    domain: {type: TYPE_STRING},
    authToken: {type: TYPE_STRING},
  },
};

export const ngrokUrlResultSchema: SchemaObject = {
  type: 'object',
  required: ['url'],
  properties: {
    url: {type: TYPE_STRING, nullable: true},
  },
};
