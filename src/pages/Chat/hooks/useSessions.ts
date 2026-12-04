import { useQueryClient } from '@tanstack/react-query'
import {
  useChatSessionsControllerFind,
  useChatSessionsControllerCreate,
  useChatSessionsControllerDeleteByChatName,
  getChatSessionsControllerFindQueryKey,
} from '../../../api/generated/api'
import type { ChatSessionsControllerCreateBody } from '../../../api/generated/models'

export function useSessions() {
  const queryClient = useQueryClient()
  const refreshSessions = () => {
    void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
  }

  const { data: sessions = [], isLoading } = useChatSessionsControllerFind()
  const { mutateAsync: createSession, isLoading: isCreating } = useChatSessionsControllerCreate({ mutation: { onSuccess: refreshSessions } })
  const { mutateAsync: deleteSessionMutation, isLoading: isDeleting } = useChatSessionsControllerDeleteByChatName({ mutation: { onSuccess: refreshSessions } })

  return {
    sessions,
    isLoading,
    createSession: (data: ChatSessionsControllerCreateBody) => createSession({ data }),
    isCreating,
    deleteSession: async (chatName: string): Promise<void> => { await deleteSessionMutation({ chatName }) },
    isDeleting,
  }
}
