import fs from 'fs';
import os from 'os';
import path from 'path';
import {getConfigPath} from '../config/app-config';

const SESSION_FILE_NAME = 'pipeline-session.json';
// O CLI guarda a sessão por diretório: o planner precisa rodar sempre no mesmo.
export const PLANNER_CWD = os.tmpdir();

export type PipelineSession = {
  sessionId: string;
  promptIds: number[];
};

function sessionFile(): string {
  return path.join(path.dirname(getConfigPath()), SESSION_FILE_NAME);
}

function transcriptExists(sessionId: string): boolean {
  const projectDir = fs.realpathSync(PLANNER_CWD).replace(/[^a-zA-Z0-9]/g, '-');
  return fs.existsSync(path.join(os.homedir(), '.claude', 'projects', projectDir, `${sessionId}.jsonl`));
}

// Perder a sessão não pode impedir gerar ou editar: só se perde o contexto.
export function savePipelineSession(session: PipelineSession): void {
  try {
    fs.writeFileSync(sessionFile(), JSON.stringify(session));
  } catch (error) {
    console.warn(`[pipeline] sessão não foi salva: ${error}`);
  }
}

function readPipelineSession(): PipelineSession | null {
  try {
    const session: PipelineSession = JSON.parse(fs.readFileSync(sessionFile(), 'utf-8'));
    return session;
  } catch {
    return null;
  }
}

// Só retoma se a sessão ainda existe e é do pipeline que está aberto.
export function findSessionFor(draftIds: number[]): string | null {
  const session = readPipelineSession();
  if (!session?.promptIds.some(id => draftIds.includes(id))) return null;
  return transcriptExists(session.sessionId) ? session.sessionId : null;
}

export function updateSessionPrompts(promptIds: number[]): void {
  const session = readPipelineSession();
  if (session) savePipelineSession({...session, promptIds});
}
