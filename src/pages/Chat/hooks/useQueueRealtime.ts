import { useEffect } from 'react'
import { useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query'
import {
  getChatSessionsControllerFindQueryKey,
  getChatSessionsControllerGetPromptsQueryKey,
  getPromptsControllerFindByIdQueryKey,
  getPromptsControllerFindQueryKey,
  getQueueQuestionsControllerListQueryKey,
} from '../../../api/generated/api'
import { subscribeRealtime, type WsPromptUpdate } from '../../../api/realtimeSocket'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

const RUNNING_STATUS = 'executing'

function refreshPromptData(queryClient: QueryClient, data: WsPromptUpdate): void {
  const invalidate = (queryKey: QueryKey) => void queryClient.invalidateQueries({ queryKey })
  if (data.chatName) invalidate(getChatSessionsControllerGetPromptsQueryKey(data.chatName))
  invalidate(getChatSessionsControllerFindQueryKey())
  invalidate(getPromptsControllerFindQueryKey())
  invalidate(getPromptsControllerFindByIdQueryKey(data.promptId))
}

// Texto parcial de um prompt em execução: vai direto para o cache, sem buscar as listas de novo
// a cada trecho. Devolve false quando mudou mais que o texto e é preciso revalidar.
function applyPartialOutput(queryClient: QueryClient, data: WsPromptUpdate): boolean {
  if (data.status !== RUNNING_STATUS || !data.chatName || !data.output) return false
  const queryKey = getChatSessionsControllerGetPromptsQueryKey(data.chatName)
  const prompts = queryClient.getQueryData<ChatSessionsControllerGetPrompts200Item[]>(queryKey)
  if (!prompts) return true
  if (prompts.find(p => p.id === data.promptId)?.status !== RUNNING_STATUS) return false
  queryClient.setQueryData(queryKey, prompts.map(p => p.id === data.promptId ? { ...p, output: data.output } : p))
  return true
}

function refreshEverything(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
  void queryClient.invalidateQueries({ queryKey: getPromptsControllerFindQueryKey() })
  void queryClient.invalidateQueries({ queryKey: getQueueQuestionsControllerListQueryKey() })
  void queryClient.invalidateQueries({ predicate: query => String(query.queryKey[0]).endsWith('/prompts') })
}

// Mantém prompts, chats e perguntas sincronizados só pelos eventos do WebSocket (sem polling).
// Ao (re)conectar, tudo é revalidado uma vez para recuperar eventos perdidos numa queda.
export function useQueueRealtime(): void {
  const queryClient = useQueryClient()

  useEffect(() => subscribeRealtime({
    update: data => {
      if (!applyPartialOutput(queryClient, data)) refreshPromptData(queryClient, data)
    },
    question: () => void queryClient.invalidateQueries({ queryKey: getQueueQuestionsControllerListQueryKey() }),
    connected: () => refreshEverything(queryClient),
  }), [queryClient])
}
