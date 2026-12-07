const CUSTOM_TITLE_TYPE = 'custom-title';
const AI_TITLE_TYPE = 'ai-title';

interface TitleEntry {
  type?: string;
  customTitle?: string;
  aiTitle?: string;
}

function parseTitleLine(line: string): TitleEntry | null {
  const mayBeTitle = line.includes(CUSTOM_TITLE_TYPE) || line.includes(AI_TITLE_TYPE);
  if (!mayBeTitle) return null;
  try {
    return JSON.parse(line) as TitleEntry;
  } catch {
    return null; // linha ainda sendo escrita
  }
}

// Título da sessão: o definido pelo usuário (/rename) vale mais que o gerado pelo Claude.
export function parseSessionTitle(transcript: string): string | null {
  let customTitle: string | null = null;
  let aiTitle: string | null = null;
  for (const line of transcript.split('\n')) {
    const entry = parseTitleLine(line);
    if (entry?.type === CUSTOM_TITLE_TYPE) customTitle = entry.customTitle ?? customTitle;
    if (entry?.type === AI_TITLE_TYPE) aiTitle = entry.aiTitle ?? aiTitle;
  }
  return customTitle ?? aiTitle;
}
