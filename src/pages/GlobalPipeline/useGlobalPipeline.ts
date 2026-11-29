import { useState } from 'react'
import { usePromptsControllerFind } from '../../api/generated/api'
import { useFocusedSessions } from '../Chat/hooks/useFocusedSessions'
import { ACTIVE_STATUSES, ALL_STATUSES, DRAFT_STATUS, PROMPT_LIMIT, REFETCH_INTERVAL } from './constants'
import { useExecuteDrafts } from './useExecuteDrafts'

export function useGlobalPipeline() {
  const [showAll, setShowAll] = useState(false)
  const [layoutVersion, setLayoutVersion] = useState(0)
  const { data: allPrompts = [], refetch } = usePromptsControllerFind(
    { status: showAll ? ALL_STATUSES : ACTIVE_STATUSES, limit: PROMPT_LIMIT },
    { query: { refetchInterval: REFETCH_INTERVAL } },
  )
  const { isExecuting, execute } = useExecuteDrafts(() => void refetch())
  const { sessions, isFiltered, focus } = useFocusedSessions()
  const chatNames = new Set(sessions.map((s) => s.chatName))
  const prompts = isFiltered
    ? allPrompts.filter((p) => p.chatName != null && chatNames.has(p.chatName))
    : allPrompts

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
    // Executar e Editar agem em todos os rascunhos: a contagem ignora a categoria.
    draftCount: allPrompts.filter((p) => p.status === DRAFT_STATUS).length,
    execute,
    reload: () => void refetch(),
    // Trocar a categoria também remonta o grafo, para recalcular as colunas.
    layoutKey: `${focus}-${layoutVersion}`,
    resetLayout: () => void resetLayout(),
  }
}
