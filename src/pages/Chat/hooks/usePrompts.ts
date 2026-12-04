import { useChatSessionsControllerGetPrompts, useProjectsControllerFindById } from '../../../api/generated/api'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import { usePromptActions } from './usePromptActions'

export function usePrompts(session: ChatSessionsControllerFind200Item | null) {
  const chatName = session?.chatName ?? ''

  const { data: project } = useProjectsControllerFindById(session?.projectId ?? 0, {
    query: { enabled: !!session?.projectId },
  })

  const { data: prompts = [], isLoading, refetch: refetchPrompts } = useChatSessionsControllerGetPrompts(chatName, {
    query: { enabled: !!chatName },
  })

  const actions = usePromptActions(chatName, project)

  return { prompts, isLoading, refetchPrompts, ...actions }
}
