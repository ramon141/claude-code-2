import { usePromptsControllerFind } from '../../../api/generated/api'
import { useFocusedSessions } from './useFocusedSessions'

const PENDING_STATUSES = ['queued', 'executing', 'rate_limited'] as const
const PENDING_STATUS_PARAM = PENDING_STATUSES.join(',')

export function useWaitablePrompts(currentChatName: string | null) {
  const { sessions, isFiltered } = useFocusedSessions()
  const { data: allPrompts = [] } = usePromptsControllerFind(
    { status: PENDING_STATUS_PARAM, limit: 200 },
    { query: { refetchInterval: 5000 } },
  )
  const chatNames = new Set(sessions.map((s) => s.chatName))

  return allPrompts.filter(
    (p) => p.chatName != null && p.chatName !== currentChatName && (!isFiltered || chatNames.has(p.chatName)),
  )
}
