import {loadAgentSdk, type AgentQuery, type McpServerStatus, type SDKUserMessage} from './agentSdk';
import {buildClaudeEnv} from './claudeEnv';

export type CapabilityCommand = {name: string; description: string; argumentHint: string; builtin: boolean};
export type CapabilityMcpTool = {name: string; description: string | null};
export type CapabilityMcpServer = {
  name: string;
  status: McpServerStatus['status'];
  error: string | null;
  scope: string | null;
  tools: CapabilityMcpTool[];
};
export type CapabilityAgent = {name: string; description: string};
export type CapabilityModel = {value: string; displayName: string; description: string};

export type ClaudeCapabilities = {
  workingDirectory: string;
  commands: CapabilityCommand[];
  mcpServers: CapabilityMcpServer[];
  agents: CapabilityAgent[];
  models: CapabilityModel[];
  fetchedAt: string;
};

export type CapabilitiesQuerySettings = {
  claudeCommand: string;
  oauthToken: string;
  workingDirectory: string;
};

const QUERY_TIMEOUT_MS = 30_000;
const MCP_SETTLE_TIMEOUT_MS = 15_000;
const MCP_POLL_INTERVAL_MS = 400;
const MCP_PENDING_STATUS = 'pending';

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Sessão ociosa: nenhuma mensagem é enviada, então não há chamada ao modelo (e
// nenhum custo). Só serve para o Claude Code carregar e relatar suas capacidades.
async function* idlePrompt(signal: AbortSignal): AsyncGenerator<SDKUserMessage, void> {
  await new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), {once: true}));
}

// Servidores MCP conectam em segundo plano: espera os "pending" assentarem.
async function settledMcpStatus(stream: AgentQuery): Promise<McpServerStatus[]> {
  const deadline = Date.now() + MCP_SETTLE_TIMEOUT_MS;
  let statuses = await stream.mcpServerStatus();
  while (statuses.some(server => server.status === MCP_PENDING_STATUS) && Date.now() < deadline) {
    await sleep(MCP_POLL_INTERVAL_MS);
    statuses = await stream.mcpServerStatus();
  }
  return statuses;
}

function toMcpServer(server: McpServerStatus): CapabilityMcpServer {
  return {
    name: server.name,
    status: server.status,
    error: server.error ?? null,
    scope: server.scope ?? null,
    tools: (server.tools ?? []).map(tool => ({name: tool.name, description: tool.description ?? null})),
  };
}

export async function queryCapabilities(settings: CapabilitiesQuerySettings): Promise<ClaudeCapabilities> {
  const sdk = await loadAgentSdk();
  const abortController = new AbortController();
  const timer = setTimeout(() => abortController.abort(), QUERY_TIMEOUT_MS);
  const stream = sdk.query({
    prompt: idlePrompt(abortController.signal),
    options: {
      cwd: settings.workingDirectory,
      env: buildClaudeEnv(settings.oauthToken),
      pathToClaudeCodeExecutable: settings.claudeCommand,
      abortController,
    },
  });
  try {
    const init = await stream.initializationResult();
    const mcp = await settledMcpStatus(stream);
    return {
      workingDirectory: settings.workingDirectory,
      commands: init.commands.map(({name, description, argumentHint, builtin}) => ({name, description, argumentHint, builtin: builtin ?? false})),
      mcpServers: mcp.map(toMcpServer),
      agents: init.agents.map(({name, description}) => ({name, description})),
      models: init.models.map(({value, displayName, description}) => ({value, displayName, description})),
      fetchedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
    stream.close();
    abortController.abort();
  }
}
