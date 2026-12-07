import {queryChatTitle} from '../claudeSdk/titleQuery';
import {ChatSession} from '../models';
import type {ChatTitler} from '../queue/chatTitler.types';
import type {QueuedPrompt} from '../queue/queue.models';
import {isPlaceholderName, sanitizeName, uniqueName} from './chat-name';
import {ChatRenameRepos, renameChat, takenChatNames} from './chat-rename';

export class AutoChatTitler implements ChatTitler {
  constructor(private repos: ChatRenameRepos, private claudeCommand: string) {}

  // Falhar aqui não pode derrubar o prompt: o chat segue provisório e tenta no próximo.
  async suggest(prompt: QueuedPrompt, oauthToken: string): Promise<string | null> {
    try {
      if (!(await this.findPendingChat(prompt.chatName))) return null;
      return await queryChatTitle({
        claudeCommand: this.claudeCommand, oauthToken, workingDirectory: prompt.workingDirectory, description: prompt.content,
      });
    } catch (error) {
      console.warn(`⚠ Não foi possível gerar o título do chat '${prompt.chatName}': ${(error as Error).message}`);
      return null;
    }
  }

  async apply(prompt: QueuedPrompt, title: string | null): Promise<void> {
    const base = sanitizeName(title ?? '');
    if (!base) return;
    try {
      const session = await this.findPendingChat(prompt.chatName);
      if (!session) return;
      const newName = uniqueName(base, await takenChatNames(this.repos.chatSessionRepo));
      await renameChat(this.repos, session, newName, true);
      prompt.chatName = newName;
    } catch (error) {
      console.warn(`⚠ Não foi possível renomear o chat '${prompt.chatName}': ${(error as Error).message}`);
    }
  }

  private async findPendingChat(chatName: string | null): Promise<ChatSession | null> {
    if (!chatName || !isPlaceholderName(chatName)) return null;
    const session = await this.repos.chatSessionRepo.findOne({where: {chatName}});
    return session?.isAutoName ? session : null;
  }
}
