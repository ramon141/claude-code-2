import type {SchemaObject} from '@loopback/rest';

const TYPE_OBJECT = 'object';
const TYPE_ARRAY = 'array';
const TYPE_BOOLEAN = 'boolean';
const TYPE_STRING = 'string';
const MCP_STATUSES = ['connected', 'failed', 'needs-auth', 'pending', 'disabled'];

const commandSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeCommand',
  required: ['name', 'description', 'argumentHint', 'builtin'],
  properties: {
    name: {type: TYPE_STRING},
    description: {type: TYPE_STRING},
    argumentHint: {type: TYPE_STRING},
    builtin: {type: TYPE_BOOLEAN},
  },
};

const mcpToolSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeMcpTool',
  required: ['name', 'description'],
  properties: {
    name: {type: TYPE_STRING},
    description: {type: TYPE_STRING, nullable: true},
  },
};

const mcpServerSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeMcpServer',
  required: ['name', 'status', 'error', 'scope', 'tools'],
  properties: {
    name: {type: TYPE_STRING},
    status: {type: TYPE_STRING, enum: MCP_STATUSES},
    error: {type: TYPE_STRING, nullable: true},
    scope: {type: TYPE_STRING, nullable: true},
    tools: {type: TYPE_ARRAY, items: mcpToolSchema},
  },
};

const agentSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeAgent',
  required: ['name', 'description'],
  properties: {name: {type: TYPE_STRING}, description: {type: TYPE_STRING}},
};

const modelSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeCapabilityModel',
  required: ['value', 'displayName', 'description'],
  properties: {
    value: {type: TYPE_STRING},
    displayName: {type: TYPE_STRING},
    description: {type: TYPE_STRING},
  },
};

export const claudeCapabilitiesSchema: SchemaObject = {
  type: TYPE_OBJECT,
  title: 'ClaudeCapabilities',
  required: ['workingDirectory', 'commands', 'mcpServers', 'agents', 'models', 'fetchedAt'],
  properties: {
    workingDirectory: {type: TYPE_STRING},
    fetchedAt: {type: TYPE_STRING},
    commands: {type: TYPE_ARRAY, items: commandSchema},
    mcpServers: {type: TYPE_ARRAY, items: mcpServerSchema},
    agents: {type: TYPE_ARRAY, items: agentSchema},
    models: {type: TYPE_ARRAY, items: modelSchema},
  },
};
