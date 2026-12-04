import fs from 'fs';
import path from 'path';

const HOT_RELOAD_ENV_VAR = 'API_HOT_RELOAD';
const HOT_RELOAD_ENABLED = 'true';
const DIST_DIR = path.join(__dirname, '..');
const COMPILED_EXTENSION = '.js';
const DEBOUNCE_MS = 1000;
const EXIT_SUCCESS = 0;

function restart(): void {
  console.log('[hot-reload] Código atualizado — reiniciando a API');
  process.exit(EXIT_SUCCESS);
}

function watchDist(): void {
  let timer: NodeJS.Timeout | undefined;
  fs.watch(DIST_DIR, {recursive: true}, (_event, fileName) => {
    if (!fileName?.toString().endsWith(COMPILED_EXTENSION)) return;
    clearTimeout(timer);
    timer = setTimeout(restart, DEBOUNCE_MS);
  });
}

// Só em desenvolvimento (tauri:dev): quando o dist muda, a API encerra na hora e o
// sidecar sobe de novo. Prompts interrompidos voltam para a fila na inicialização.
export function setupHotReload(): void {
  if (process.env[HOT_RELOAD_ENV_VAR] !== HOT_RELOAD_ENABLED) return;
  try {
    watchDist();
  } catch (error) {
    // Sem watchers disponíveis no sistema (EMFILE/ENOSPC) a API segue no ar, só sem recarregar.
    console.warn(`[hot-reload] Desativado: ${(error as Error).message}`);
  }
}
