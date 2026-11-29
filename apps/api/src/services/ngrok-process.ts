import {spawnSync, spawn} from 'child_process';

const NGROK_COMMAND = 'ngrok';
const NGROK_PORT = 7300;
const NGROK_WEB_PORTS = [4040, 4041, 4042, 4043, 4044];
const NGROK_KILL_DELAY_MS = 800;
const NGROK_AUTH_WINDOW_MS = 8000;
const NGROK_AUTH_PATTERNS = [
  'err_ngrok_401', 'err_ngrok_402', 'err_ngrok_403',
  'authentication failed', 'invalid token', 'account suspended',
  'billing', 'unauthorized',
];
const NGROK_AUTH_WARNING =
  'ngrok: falha de autenticação ou conta suspensa. O webhook externo não está disponível. Verifique o token do ngrok.';

export const NGROK_MISSING_MESSAGE =
  'ngrok não está instalado neste computador. Instale o ngrok e tente ativar o túnel novamente.';
const NGROK_SPAWN_ERROR = 'ngrok: não foi possível iniciar o túnel.';
const MISSING_COMMAND_CODE = 'ENOENT';

type NgrokTunnel = {public_url?: string; config?: {addr?: string}};
type NgrokResponse = {tunnels?: NgrokTunnel[]};

async function fetchJson(port: number): Promise<NgrokResponse | null> {
  return new Promise(resolve => {
    const http = require('http') as typeof import('http');
    const req = http.get({host: '127.0.0.1', port, path: '/api/tunnels', timeout: 1000}, res => {
      let body = '';
      res.on('data', (c: Buffer) => (body += String(c)));
      res.on('end', () => {
        try { resolve(JSON.parse(body) as NgrokResponse); } catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

async function findNgrokWebPort(): Promise<number | null> {
  for (const port of NGROK_WEB_PORTS) {
    const data = await fetchJson(port);
    const isOurs = data?.tunnels?.some(t => {
      const addr = t.config?.addr ?? '';
      return addr.includes(`:${NGROK_PORT}`) || addr === String(NGROK_PORT);
    });
    if (isOurs) return port;
  }
  return null;
}

function killNgrokForPort(): void {
  spawnSync('pkill', ['-f', `ngrok http ${NGROK_PORT}`], {encoding: 'utf-8'});
}

export function isNgrokInstalled(): boolean {
  return !spawnSync(NGROK_COMMAND, ['version']).error;
}

// Sem este listener, uma falha no spawn vira evento 'error' não tratado e derruba a API.
function handleSpawnError(error: NodeJS.ErrnoException, onWarning?: (message: string) => void): void {
  const message = error.code === MISSING_COMMAND_CODE ? NGROK_MISSING_MESSAGE : NGROK_SPAWN_ERROR;
  console.warn(`[ngrok] ${message} (${error.message})`);
  onWarning?.(message);
}

function spawnNgrok(domain: string | undefined, onAuthWarning?: (message: string) => void): void {
  const args = ['http', String(NGROK_PORT), '--log=stdout'];
  if (domain && domain.length > 0) args.push(`--url=${domain}`);
  const child = spawn(NGROK_COMMAND, args, {detached: true, stdio: ['ignore', 'ignore', 'pipe']});
  child.on('error', error => handleSpawnError(error, onAuthWarning));
  child.unref();

  if (!onAuthWarning) return;

  let stderrBuf = '';
  let settled = false;
  const timer = setTimeout(() => { settled = true; }, NGROK_AUTH_WINDOW_MS);

  child.stderr?.on('data', (chunk: Buffer) => {
    if (settled) return;
    stderrBuf += chunk.toString().toLowerCase();
    if (NGROK_AUTH_PATTERNS.some(p => stderrBuf.includes(p))) {
      settled = true;
      clearTimeout(timer);
      onAuthWarning(NGROK_AUTH_WARNING);
    }
  });
  child.once('exit', () => clearTimeout(timer));
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function restartNgrok(
  enabled: boolean,
  domain?: string,
  onAuthWarning?: (message: string) => void,
): Promise<void> {
  killNgrokForPort();
  await sleep(NGROK_KILL_DELAY_MS);
  if (enabled) spawnNgrok(domain && domain.length > 0 ? domain : undefined, onAuthWarning);
}

export {findNgrokWebPort};
