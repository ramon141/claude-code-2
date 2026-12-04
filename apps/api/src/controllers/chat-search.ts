import {ChatSession, Project} from '../models';
import {ChatSessionRepository, ProjectRepository} from '../repositories';
import {SqliteDataSource} from '../datasources';
import {ChatSearchResult} from './chat-sessions.schemas';

const MIN_SEARCH_LENGTH = 2;
// Janela do snippet: recorta o texto ao redor da 1ª ocorrência (não do início)
const SNIPPET_LEAD = 70;
const SNIPPET_WINDOW = 400;
const SNIPPET_CONTEXT = 70;
const ELLIPSIS = '...';

type MatchSource = ChatSearchResult['matchedIn'][number];
type AggRow = {chat_name: string; matches_content: number; matches_output: number};
type SessionRow = {chat_name: string};
type SnippetRow = {chat_name: string; text: string};

export interface ChatSearchDeps {
  db: SqliteDataSource;
  chatSessionRepo: ChatSessionRepository;
  projectRepo: ProjectRepository;
}

// Restrição da busca aos chats de alguns projetos: trecho SQL e seus parâmetros.
interface SearchFilter {
  sql: string;
  params: string[];
}

interface SearchMatches {
  byName: Set<string>;
  byText: Map<string, AggRow>;
}

// projectIds (CSV) restringe a busca aos chats desses projetos; ausente = todos.
// null significa que o recorte pedido não contém nenhum chat.
async function resolveFilter(deps: ChatSearchDeps, projectIds?: string): Promise<SearchFilter | null> {
  if (projectIds === undefined) return {sql: '', params: []};
  const ids = projectIds.split(',').map(Number).filter(n => Number.isInteger(n));
  if (ids.length === 0) return null;
  const sessions = await deps.chatSessionRepo.find({where: {projectId: {inq: ids}}});
  const names = sessions.map(s => s.chatName);
  if (names.length === 0) return null;
  return {sql: ` AND chat_name IN (${names.map(() => '?').join(',')})`, params: names};
}

// SQLite: LIKE já é case-insensitive para ASCII; MAX(expr) sobre um booleano 1/0
// equivale ao bool_or do Postgres. Placeholders posicionais `?` — o pattern é
// repetido por ocorrência.
async function findMatches(deps: ChatSearchDeps, pattern: string, filter: SearchFilter): Promise<SearchMatches> {
  const [aggRows, sessionRows] = await Promise.all([
    deps.db.execute(
      `SELECT chat_name, MAX(content LIKE ?) AS matches_content, MAX(execution_log LIKE ?) AS matches_output
       FROM prompts
       WHERE chat_name IS NOT NULL AND (content LIKE ? OR execution_log LIKE ?)${filter.sql}
       GROUP BY chat_name`,
      [pattern, pattern, pattern, pattern, ...filter.params],
    ),
    deps.db.execute(`SELECT chat_name FROM chat_sessions WHERE chat_name LIKE ?${filter.sql}`, [pattern, ...filter.params]),
  ]);
  return {
    byName: new Set((sessionRows as SessionRow[]).map(r => r.chat_name)),
    byText: new Map((aggRows as AggRow[]).map(r => [r.chat_name, r])),
  };
}

function extractSnippet(text: string, query: string): string {
  const pos = text.toLowerCase().indexOf(query.toLowerCase());
  if (pos === -1) return text.slice(0, SNIPPET_CONTEXT * 2);
  const start = Math.max(0, pos - SNIPPET_CONTEXT);
  const end = Math.min(text.length, pos + query.length + SNIPPET_CONTEXT);
  return (start > 0 ? ELLIPSIS : '') + text.slice(start, end) + (end < text.length ? ELLIPSIS : '');
}

// SQLite não tem DISTINCT ON: agrupa por chat_name e usa MIN(id) — com uma
// função agregada, as colunas "livres" vêm da linha do MIN (menor id).
async function findSnippets(deps: ChatSearchDeps, query: string, filter: SearchFilter): Promise<Map<string, string>> {
  const pattern = `%${query}%`;
  const rows = await deps.db.execute(
    `SELECT chat_name, MIN(id) AS id,
       substr(src, MAX(1, instr(lower(src), lower(?)) - ${SNIPPET_LEAD}), ${SNIPPET_WINDOW}) AS text
     FROM (
       SELECT chat_name, id, CASE WHEN content LIKE ? THEN content ELSE execution_log END AS src
       FROM prompts
       WHERE chat_name IS NOT NULL AND (content LIKE ? OR execution_log LIKE ?)${filter.sql}
     )
     GROUP BY chat_name`,
    [query, pattern, pattern, pattern, ...filter.params],
  );
  return new Map((rows as SnippetRow[]).map(r => [r.chat_name, extractSnippet(r.text ?? '', query)]));
}

function matchSources(chatName: string, matches: SearchMatches): MatchSource[] {
  const sources: MatchSource[] = [];
  if (matches.byName.has(chatName)) sources.push('chatName');
  const text = matches.byText.get(chatName);
  if (text?.matches_content) sources.push('content');
  if (text?.matches_output) sources.push('output');
  return sources;
}

function toResult(session: ChatSession, project: Project | undefined, matchedIn: MatchSource[], snippet: string): ChatSearchResult {
  return {
    chatName: session.chatName, sessionId: session.sessionId, projectId: session.projectId,
    projectName: project?.name ?? '', workingDirectory: project?.workDir ?? '',
    totalPrompts: session.totalPrompts, lastUsed: session.lastUsed, createdAt: session.createdAt,
    matchedIn, snippet,
  };
}

async function buildResults(deps: ChatSearchDeps, matches: SearchMatches, snippets: Map<string, string>, names: string[]): Promise<ChatSearchResult[]> {
  const sessions = await deps.chatSessionRepo.find({where: {chatName: {inq: names}}, order: ['lastUsed DESC']});
  const projectIds = [...new Set(sessions.map(s => s.projectId))];
  const projects = await deps.projectRepo.find({where: {id: {inq: projectIds}}});
  const projectMap = new Map(projects.map(p => [p.id, p]));
  return sessions.map(s => toResult(s, projectMap.get(s.projectId), matchSources(s.chatName, matches), snippets.get(s.chatName) ?? ''));
}

export async function searchChats(deps: ChatSearchDeps, q: string, projectIds?: string): Promise<ChatSearchResult[]> {
  if (!q || q.trim().length < MIN_SEARCH_LENGTH) return [];
  const query = q.trim();
  const filter = await resolveFilter(deps, projectIds);
  if (!filter) return [];
  const matches = await findMatches(deps, `%${query}%`, filter);
  const names = [...new Set([...matches.byName, ...matches.byText.keys()])];
  if (names.length === 0) return [];
  const snippets = await findSnippets(deps, query, filter);
  return buildResults(deps, matches, snippets, names);
}
