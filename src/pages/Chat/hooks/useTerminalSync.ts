import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getChatSessionsControllerFindQueryKey,
  getChatSessionsControllerGetPromptsQueryKey,
  useTerminalSyncControllerSyncTerminal,
} from '../../../api/generated/api'

const SYNC_INTERVAL_MS = 5000

// Traz para o chat o que foi conversado no terminal. Passe null para não sincronizar.
export function useTerminalSync(chatName: string | null) {
  const queryClient = useQueryClient()
  const { mutate: syncTerminal } = useTerminalSyncControllerSyncTerminal({
    mutation: {
      onSuccess: ({ imported }, variables) => {
        if (!imported) return
        queryClient.invalidateQueries({
          queryKey: getChatSessionsControllerGetPromptsQueryKey(variables.chatName),
        })
        queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
      },
    },
  })

  // Sincroniza ao abrir o terminal, periodicamente e uma última vez ao fechar.
  useEffect(() => {
    if (!chatName) return
    const sync = () => syncTerminal({ chatName })
    sync()
    const timer = setInterval(sync, SYNC_INTERVAL_MS)
    return () => {
      clearInterval(timer)
      sync()
    }
  }, [chatName, syncTerminal])
}
