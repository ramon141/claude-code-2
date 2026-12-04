export const OAUTH_TOKEN_ENV_VAR = 'CLAUDE_CODE_OAUTH_TOKEN';

// Credenciais que, se existirem no ambiente, têm precedência sobre o token OAuth
// da conta e fariam a execução ser cobrada por token em vez de usar a assinatura.
const CONFLICTING_AUTH_ENV_VARS = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN'] as const;

export type ClaudeEnv = Record<string, string | undefined>;

export function buildClaudeEnv(oauthToken: string): ClaudeEnv {
  const env: ClaudeEnv = {...process.env, [OAUTH_TOKEN_ENV_VAR]: oauthToken};
  for (const name of CONFLICTING_AUTH_ENV_VARS) delete env[name];
  return env;
}
