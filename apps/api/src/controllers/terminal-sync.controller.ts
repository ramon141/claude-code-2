import {repository} from '@loopback/repository';
import {HttpErrors, param, post, response, SchemaObject} from '@loopback/rest';
import {ChatSession, Prompt} from '../models';
import {ChatSessionRepository, ProjectRepository, PromptRepository} from '../repositories';
import {readTranscript} from '../claudeSession/transcriptFile';
import {parseTerminalTurns, TerminalTurn} from '../claudeSession/transcript';
import {OK, okSpec} from './controller.helpers';

const syncResultSchema: SchemaObject = {
  type: 'object',
  required: ['imported'],
  properties: {imported: {type: 'number'}},
};

interface SyncResult {
  imported: number;
}

// Sincronizações do mesmo chat rodam uma por vez, para não duplicar mensagens.
const runningSyncs = new Map<string, Promise<SyncResult>>();

export class TerminalSyncController {
  constructor(
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(ProjectRepository) private projectRepo: ProjectRepository,
  ) {}

  @post('/chat-sessions/{chatName}/terminal-sync')
  @response(OK, okSpec('Importa as conversas feitas no terminal', syncResultSchema))
  async syncTerminal(@param.path.string('chatName') chatName: string): Promise<SyncResult> {
    const running = runningSyncs.get(chatName);
    if (running) return running;
    const sync = this.importTurns(chatName).finally(() => runningSyncs.delete(chatName));
    runningSyncs.set(chatName, sync);
    return sync;
  }

  private async importTurns(chatName: string): Promise<SyncResult> {
    const session = await this.chatSessionRepo.findOne({where: {chatName}});
    if (!session) throw new HttpErrors.NotFound(`ChatSession "${chatName}" not found`);
    if (!session.sessionId) return {imported: 0};
    const transcript = await readTranscript(session.sessionId).catch(() => {
      throw new HttpErrors.UnprocessableEntity('Não foi possível ler a sessão do Claude');
    });
    const syncedAt = session.terminalSyncedAt ?? '';
    const turns = parseTerminalTurns(transcript ?? '').filter(turn => turn.startedAt > syncedAt);
    for (const turn of turns) await this.saveTurn(session, turn);
    return {imported: turns.length};
  }

  private async saveTurn(session: ChatSession, turn: TerminalTurn): Promise<void> {
    const project = await this.projectRepo.findById(session.projectId).catch(() => {
      throw new HttpErrors.UnprocessableEntity(`Project ${session.projectId} not found`);
    });
    // O chat pode ter sido renomeado enquanto a sessão era lida.
    const {chatName} = await this.chatSessionRepo.findById(session.id);
    await this.promptRepo.create(new Prompt({
      content: turn.content, output: turn.output, status: turn.isCompleted ? 'completed' : 'cancelled',
      chatName, sessionId: session.sessionId, workingDirectory: project.workDir,
      createdAt: turn.startedAt, lastExecuted: turn.finishedAt,
      inputTokens: turn.inputTokens, outputTokens: turn.outputTokens,
    }));
    // Marca o ponto já importado; assim, mensagem apagada no chat não volta.
    session.terminalSyncedAt = turn.startedAt;
    await this.chatSessionRepo.updateById(session.id, {
      terminalSyncedAt: turn.startedAt,
      lastUsed: turn.finishedAt,
      totalPrompts: (session.totalPrompts = (session.totalPrompts ?? 0) + 1),
    });
  }
}
