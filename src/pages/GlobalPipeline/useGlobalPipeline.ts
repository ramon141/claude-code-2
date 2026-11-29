import { useState } from 'react'
import { toast } from 'react-toastify'
import { usePromptsControllerExecuteDrafts, usePromptsControllerFind } from '../../api/generated/api'
import { ACTIVE_STATUSES, ALL_STATUSES, DRAFT_STATUS, PROMPT_LIMIT, REFETCH_INTERVAL } from './constants'

export function useGlobalPipeline() {
  const [showAll, setShowAll] = useState(false)
  const [layoutVersion, setLayoutVersion] = useState(0)
  const { data: prompts = [], refetch } = usePromptsControllerFind(
    { status: showAll ? ALL_STATUSES : ACTIVE_STATUSES, limit: PROMPT_LIMIT },
    { query: { refetchInterval: REFETCH_INTERVAL } },
  )
  const { mutateAsync: executeDrafts, isLoading: isExecuting } = usePromptsControllerExecuteDrafts()

  const execute = async () => {
    const result = await executeDrafts()
    const count = result.queued ?? 0
    if (count === 0) {
      toast.info('Nenhum rascunho para executar.')
    } else {
      toast.success(`${count} prompt${count > 1 ? 's' : ''} enfileirado${count > 1 ? 's' : ''}!`)
    }
    void refetch()
  }

  // Após uma edição a ordem muda: o grafo é remontado para não manter posições antigas.
  const resetLayout = async () => {
    await refetch()
    setLayoutVersion((version) => version + 1)
  }

  return {
    prompts,
    showAll,
    setShowAll,
    isExecuting,
    draftCount: prompts.filter((p) => p.status === DRAFT_STATUS).length,
    execute: () => void execute(),
    reload: () => void refetch(),
    layoutVersion,
    resetLayout: () => void resetLayout(),
  }
}
