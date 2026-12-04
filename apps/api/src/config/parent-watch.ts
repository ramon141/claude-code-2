const PARENT_PIPE_ENV_VAR = 'API_PARENT_PIPE';
const PARENT_PIPE_ENABLED = 'true';
const PARENT_GONE_EVENTS = ['end', 'close', 'error'] as const;
const EXIT_SUCCESS = 0;

// O sidecar mantém o stdin da API aberto enquanto o app existe. O sistema fecha o
// canal quando o app encerra (mesmo morto à força), e a API sai junto em vez de
// ficar órfã segurando a porta.
export function watchParentProcess(): void {
  if (process.env[PARENT_PIPE_ENV_VAR] !== PARENT_PIPE_ENABLED) return;
  const exitWithParent = (): void => {
    process.exit(EXIT_SUCCESS);
  };
  for (const event of PARENT_GONE_EVENTS) process.stdin.once(event, exitWithParent);
  process.stdin.resume();
}
