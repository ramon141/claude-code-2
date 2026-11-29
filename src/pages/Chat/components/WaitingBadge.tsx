import { Link } from 'lucide-react'
import { getPromptsControllerFindByIdQueryKey, usePromptsControllerFindById } from '../../../api/generated/api'
import { BLOCKING_STATUS_LABELS } from './blockedDependency'
import BlockedNotice from './BlockedNotice'

const DEPENDENCY_REFETCH_MS = 10_000

export default function WaitingBadge({ waitForPromptId }: { waitForPromptId: number }) {
  const { data: dependency } = usePromptsControllerFindById(waitForPromptId, {
    query: { queryKey: getPromptsControllerFindByIdQueryKey(waitForPromptId), refetchInterval: DEPENDENCY_REFETCH_MS },
  })
  const status = dependency?.status

  if (status && BLOCKING_STATUS_LABELS.has(status)) {
    return <BlockedNotice blockerId={waitForPromptId} blockerStatus={status} />
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-claude-primary/10 text-claude-primary/70 border border-claude-primary/20">
      <Link className="w-3 h-3" />Aguardando #{waitForPromptId}
    </span>
  )
}
