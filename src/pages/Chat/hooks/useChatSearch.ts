import { useState, useMemo, useCallback, useEffect } from 'react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

type Prompt = ChatSessionsControllerGetPrompts200Item

const DEBOUNCE_MS = 300

function matchesQuery(prompt: Prompt, query: string): boolean {
  const q = query.toLowerCase()
  return (prompt.content ?? '').toLowerCase().includes(q) || (prompt.output ?? '').toLowerCase().includes(q)
}

// Limpar aplica na hora; digitar espera o usuário parar.
function useDebouncedQuery(query: string): string {
  const [debounced, setDebounced] = useState('')
  useEffect(() => {
    if (!query.trim()) { setDebounced(''); return }
    const timer = setTimeout(() => setDebounced(query), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query])
  return debounced
}

// Ids dos prompts que casam com a busca, na ordem do chat.
function useMatchedIds(prompts: Prompt[], query: string): number[] {
  return useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return []
    return prompts.filter(p => matchesQuery(p, trimmed)).map(p => p.id!)
  }, [prompts, query])
}

function useMatchNavigation(totalMatches: number) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const safeIndex = totalMatches === 0 ? 0 : Math.min(currentIndex, totalMatches - 1)
  const goNext = useCallback(() => setCurrentIndex(i => (totalMatches === 0 ? 0 : (i + 1) % totalMatches)), [totalMatches])
  const goPrev = useCallback(() => setCurrentIndex(i => (totalMatches === 0 ? 0 : (i - 1 + totalMatches) % totalMatches)), [totalMatches])
  const resetIndex = useCallback(() => setCurrentIndex(0), [])
  return { safeIndex, goNext, goPrev, resetIndex }
}

export function useChatSearch(prompts: Prompt[]) {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedQuery(query)
  const matchedIdList = useMatchedIds(prompts, debouncedQuery)
  const matchedIds = useMemo(() => new Set(matchedIdList), [matchedIdList])
  const { safeIndex, goNext, goPrev, resetIndex } = useMatchNavigation(matchedIdList.length)

  const handleSetQuery = useCallback((q: string) => {
    setQuery(q)
    resetIndex()
  }, [resetIndex])

  return {
    query,
    activeQuery: debouncedQuery,
    isPending: query !== debouncedQuery,
    setQuery: handleSetQuery,
    matchedIds,
    currentMatchId: matchedIdList[safeIndex] ?? null,
    currentIndex: safeIndex,
    totalMatches: matchedIdList.length,
    goNext,
    goPrev,
  }
}
