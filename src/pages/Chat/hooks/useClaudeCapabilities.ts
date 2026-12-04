import { useMemo, useState } from 'react'
import { useClaudeCapabilitiesControllerCapabilities } from '../../../api/generated/api'
import type { ClaudeCapabilities } from '../../../api/generated/models'
import { CAPABILITIES_STALE_TIME_MS } from '../constants/capabilities'

interface UseClaudeCapabilitiesResult {
  capabilities: ClaudeCapabilities | undefined
  isLoading: boolean
  isError: boolean
  isRefreshing: boolean
  refresh: () => void
}

// Skills, MCP, agents e modelos como o Claude Code os enxerga na pasta. Cada
// consulta inicia o Claude Code no servidor, por isso só roda quando `enabled`.
export function useClaudeCapabilities(workingDirectory: string, enabled: boolean): UseClaudeCapabilitiesResult {
  const [forceRefresh, setForceRefresh] = useState(false)
  const params = useMemo(
    () => ({ workingDirectory, ...(forceRefresh ? { refresh: true } : {}) }),
    [workingDirectory, forceRefresh],
  )
  const { data, isLoading, isError, isFetching, refetch } = useClaudeCapabilitiesControllerCapabilities(params, {
    query: { enabled: enabled && workingDirectory.length > 0, staleTime: CAPABILITIES_STALE_TIME_MS, retry: false },
  })

  // Primeiro "Atualizar" troca a chave (refresh=true); os seguintes refazem a mesma consulta.
  const refresh = () => {
    if (forceRefresh) void refetch()
    else setForceRefresh(true)
  }

  return { capabilities: data, isLoading, isError, isRefreshing: isFetching && !isLoading, refresh }
}
