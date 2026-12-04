import { useMemo } from 'react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import { tokensTotal } from '../components/ChatHeaderActions'

// Cada prompt guarda o total acumulado de tokens da conversa até aquele ponto.
// Para cada mensagem devolve o total acumulado da ANTERIOR (o MessageItem mostra
// a diferença: quanto essa mensagem especificamente consumiu).
export function usePreviousTokensTotals(prompts: ChatSessionsControllerGetPrompts200Item[]): (number | null)[] {
  return useMemo(() => {
    const previousTotalsByIndex: (number | null)[] = []
    let lastKnownTotal: number | null = null
    for (const prompt of prompts) {
      previousTotalsByIndex.push(lastKnownTotal)
      lastKnownTotal = tokensTotal(prompt) ?? lastKnownTotal
    }
    return previousTotalsByIndex
  }, [prompts])
}
