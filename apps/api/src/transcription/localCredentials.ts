import fs from 'fs';
import os from 'os';
import path from 'path';

const CREDENTIALS_FILE = '.credentials.json';
const DEFAULT_CONFIG_DIR = '.claude';
// Evita usar um token que vence no meio da transcrição.
const EXPIRY_MARGIN_MS = 30_000;

type Credentials = {claudeAiOauth?: {accessToken?: string; expiresAt?: number}};

/** Token OAuth do login do Claude Code nesta máquina; null se faltar ou estiver vencido. */
export function readLocalAccessToken(): string | null {
  const configDir = process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), DEFAULT_CONFIG_DIR);
  try {
    const content = fs.readFileSync(path.join(configDir, CREDENTIALS_FILE), 'utf8');
    const oauth = (JSON.parse(content) as Credentials).claudeAiOauth;
    if (!oauth?.accessToken) return null;
    if (oauth.expiresAt && oauth.expiresAt < Date.now() + EXPIRY_MARGIN_MS) return null;
    return oauth.accessToken;
  } catch {
    return null;
  }
}
