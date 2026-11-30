import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const SESSION_ID_PATTERN = /^[A-Za-z0-9-]+$/;

// Procura em todos os projetos: a pasta do projeto pode ter mudado desde o início da sessão.
export async function readTranscript(sessionId: string): Promise<string | null> {
  if (!SESSION_ID_PATTERN.test(sessionId)) return null;
  const configDir = process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude');
  const projectsDir = path.join(configDir, 'projects');
  if (!fs.existsSync(projectsDir)) return null;
  const candidates = (await fs.promises.readdir(projectsDir))
    .map(dir => path.join(projectsDir, dir, `${sessionId}.jsonl`))
    .filter(file => fs.existsSync(file));
  if (candidates.length === 0) return null;
  // A cópia modificada por último é a que está em uso.
  candidates.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return fs.promises.readFile(candidates[0], 'utf-8');
}
