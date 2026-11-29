import fs from 'fs';
import path from 'path';
import {ClaudeCodeApiApplication} from '../application';
import {PromptStatus} from '../models/prompt.model';
import {PromptRepository} from '../repositories';

const HOT_RELOAD_ENV_VAR = 'API_HOT_RELOAD';
const HOT_RELOAD_ENABLED = 'true';
const DIST_DIR = path.join(__dirname, '..');
const COMPILED_EXTENSION = '.js';
const DEBOUNCE_MS = 1000;
const BUSY_RETRY_MS = 5000;
const EXECUTING_STATUS: PromptStatus = 'executing';
const EXIT_SUCCESS = 0;

// Só em desenvolvimento (tauri:dev): quando o dist muda, a API encerra e o
// sidecar sobe de novo. Espera os prompts em execução para não interrompê-los.
export async function setupHotReload(app: ClaudeCodeApiApplication): Promise<void> {
  if (process.env[HOT_RELOAD_ENV_VAR] !== HOT_RELOAD_ENABLED) return;
  const prompts = await app.getRepository(PromptRepository);
  let timer: NodeJS.Timeout | undefined;

  const restartWhenIdle = async (): Promise<void> => {
    const {count} = await prompts.count({status: EXECUTING_STATUS});
    if (count > 0) {
      console.log(`[hot-reload] Aguardando ${count} prompt(s) em execução`);
      schedule(BUSY_RETRY_MS);
      return;
    }
    console.log('[hot-reload] Código atualizado — reiniciando a API');
    process.exit(EXIT_SUCCESS);
  };

  const schedule = (delay: number): void => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      restartWhenIdle().catch((error: Error) => console.warn(`[hot-reload] ${error.message}`));
    }, delay);
  };

  fs.watch(DIST_DIR, {recursive: true}, (_event, fileName) => {
    if (fileName?.toString().endsWith(COMPILED_EXTENSION)) schedule(DEBOUNCE_MS);
  });
}
