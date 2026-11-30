// Lê o arquivo de sessão do Claude e extrai as conversas feitas no terminal.

// "cli" é o Claude interativo; os prompts da fila rodam como "sdk-cli" e já estão no banco.
const INTERACTIVE_ENTRYPOINT = 'cli';
const HUMAN_ORIGIN = 'human';
const TEXT_BLOCK = 'text';
const FINAL_STOP_REASONS = new Set(['end_turn', 'stop_sequence']);
// Comandos do terminal (ex.: /clear) são gravados como XML.
const COMMAND_PREFIXES = ['<command-', '<local-command-', '<bash-'];

interface ContentBlock {
  type: string;
  text?: string;
}

interface Usage {
  input_tokens?: number;
  output_tokens?: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
}

interface TranscriptEntry {
  type: string;
  entrypoint?: string;
  isMeta?: boolean;
  isSidechain?: boolean;
  timestamp?: string;
  origin?: {kind?: string};
  message?: {content?: string | ContentBlock[]; stop_reason?: string | null; usage?: Usage};
}

export interface TerminalTurn {
  content: string;
  output: string;
  startedAt: string;
  finishedAt: string;
  isCompleted: boolean;
  inputTokens: number | null;
  outputTokens: number | null;
}

interface OpenTurn extends TerminalTurn {
  texts: string[];
}

function readText(content: string | ContentBlock[] | undefined): string {
  if (typeof content === 'string') return content.trim();
  const texts = (content ?? []).filter(b => b.type === TEXT_BLOCK).map(b => b.text ?? '');
  return texts.join('\n\n').trim();
}

function parseLine(line: string): TranscriptEntry | null {
  try {
    return JSON.parse(line) as TranscriptEntry;
  } catch {
    return null; // linha ainda sendo escrita
  }
}

function isHumanPrompt(entry: TranscriptEntry): boolean {
  return entry.type === 'user' && !entry.isMeta && entry.origin?.kind === HUMAN_ORIGIN;
}

function openTurn(entry: TranscriptEntry): OpenTurn | null {
  const content = readText(entry.message?.content);
  const isCommand = COMMAND_PREFIXES.some(prefix => content.startsWith(prefix));
  if (entry.entrypoint !== INTERACTIVE_ENTRYPOINT || !content || isCommand) return null;
  const startedAt = entry.timestamp ?? new Date().toISOString();
  return {content, output: '', texts: [], startedAt, finishedAt: startedAt, isCompleted: false, inputTokens: null, outputTokens: null};
}

function addResponse(turn: OpenTurn, entry: TranscriptEntry): void {
  const {content, stop_reason: stopReason, usage} = entry.message ?? {};
  const text = readText(content);
  if (text) turn.texts.push(text);
  turn.output = turn.texts.join('\n\n');
  turn.finishedAt = entry.timestamp ?? turn.finishedAt;
  // O bloco de raciocínio também traz "end_turn"; só o texto encerra a resposta.
  turn.isCompleted = Boolean(text) && FINAL_STOP_REASONS.has(stopReason ?? '');
  if (!usage) return;
  turn.inputTokens = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
  turn.outputTokens = usage.output_tokens ?? 0;
}

function toTurn({texts: _texts, ...turn}: OpenTurn): TerminalTurn {
  return turn;
}

// Retorna só os turnos encerrados: respondidos, ou seguidos por um novo prompt.
export function parseTerminalTurns(transcript: string): TerminalTurn[] {
  const turns: TerminalTurn[] = [];
  let current: OpenTurn | null = null;
  for (const line of transcript.split('\n')) {
    const entry = parseLine(line);
    if (!entry || entry.isSidechain) continue;
    if (isHumanPrompt(entry)) {
      if (current) turns.push(toTurn(current));
      current = openTurn(entry);
    } else if (current && entry.type === 'assistant') {
      addResponse(current, entry);
    }
  }
  if (current?.isCompleted) turns.push(toTurn(current));
  return turns;
}
