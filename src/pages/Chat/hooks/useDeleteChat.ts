import { disposeTerminal } from '../terminal/terminalRegistry'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface Options {
  sessions: ChatSessionsControllerFind200Item[]
  deleteSession: (chatName: string) => Promise<void>
  onDeleted: (id: number) => void
}

// Apaga o chat e libera o que estava aberto para ele (terminal e painel).
export function useDeleteChat({ sessions, deleteSession, onDeleted }: Options) {
  return async (chatName: string): Promise<void> => {
    const deletedId = sessions.find(s => s.chatName === chatName)?.id
    await deleteSession(chatName)
    if (deletedId === undefined) return
    disposeTerminal(deletedId)
    onDeleted(deletedId)
  }
}
