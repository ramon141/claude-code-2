import {readTranscript} from '../claudeSession/transcriptFile';
import {parseSessionTitle} from '../claudeSession/transcriptTitle';
import {ChatSession} from '../models';
import {ChatSessionRepository, PromptRepository} from '../repositories';
import {PLACEHOLDER_CHAT_NAME, sanitizeName, uniqueName} from './chat-name';

export type ChatRenameRepos = {chatSessionRepo: ChatSessionRepository; promptRepo: PromptRepository};

export async function takenChatNames(chatSessionRepo: ChatSessionRepository): Promise<Set<string>> {
  const sessions = await chatSessionRepo.find();
  return new Set(sessions.map(session => session.chatName));
}

// Nome de um chat criado sem nome: o título que a sessão já tem no Claude, ou um provisório.
export async function resolveAutoName(chatSessionRepo: ChatSessionRepository, sessionId: string | null): Promise<string> {
  const transcript = sessionId ? await readTranscript(sessionId).catch(() => null) : null;
  const title = sanitizeName(parseSessionTitle(transcript ?? '') ?? '');
  return uniqueName(title || PLACEHOLDER_CHAT_NAME, await takenChatNames(chatSessionRepo));
}

// O chatName liga os prompts ao chat: os dois mudam juntos.
export async function renameChat(repos: ChatRenameRepos, session: ChatSession, newName: string, isAutoName: boolean): Promise<void> {
  await repos.chatSessionRepo.updateById(session.id, {chatName: newName, isAutoName});
  if (newName !== session.chatName) await repos.promptRepo.updateAll({chatName: newName}, {chatName: session.chatName});
}
