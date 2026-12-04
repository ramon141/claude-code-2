import type * as AgentSdk from '@anthropic-ai/claude-agent-sdk';

export type AgentSdkModule = typeof AgentSdk;
export type {
  CanUseTool,
  McpServerStatus,
  Options as AgentQueryOptions,
  PermissionResult,
  Query as AgentQuery,
  SDKMessage,
  SDKResultMessage,
  SDKUserMessage,
  SlashCommand,
} from '@anthropic-ai/claude-agent-sdk';
export type {AskUserQuestionInput} from '@anthropic-ai/claude-agent-sdk/sdk-tools';

const SDK_PACKAGE_NAME = '@anthropic-ai/claude-agent-sdk';
const MODULE_NOT_FOUND_CODE = 'MODULE_NOT_FOUND';

let loading: Promise<AgentSdkModule> | null = null;

// Bundle gerado por scripts/bundle-agent-sdk.mjs (CommonJS puro). É o único
// caminho que funciona dentro do binário `pkg`, onde o SDK ESM não carrega.
function requireBundledSdk(): AgentSdkModule {
  return require('../vendor/agent-sdk.cjs') as AgentSdkModule;
}

// Alternativa para quando o bundle ainda não foi gerado (ex.: `tsc --watch`
// isolado): import() real, que o TypeScript não transforma em require().
function importSdkPackage(): Promise<AgentSdkModule> {
  // eslint-disable-next-line no-new-func
  const dynamicImport = new Function('specifier', 'return import(specifier)') as (specifier: string) => Promise<AgentSdkModule>;
  return dynamicImport(SDK_PACKAGE_NAME);
}

function isModuleNotFound(error: Error): boolean {
  return (error as NodeJS.ErrnoException).code === MODULE_NOT_FOUND_CODE;
}

async function resolveSdk(): Promise<AgentSdkModule> {
  try {
    return requireBundledSdk();
  } catch (error) {
    if (!isModuleNotFound(error as Error)) throw error;
    return importSdkPackage();
  }
}

export function loadAgentSdk(): Promise<AgentSdkModule> {
  if (!loading) {
    loading = resolveSdk().catch((error: Error) => {
      loading = null;
      throw error;
    });
  }
  return loading;
}
