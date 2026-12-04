import { useState } from 'react'
import { disposeTerminal } from '../terminal/terminalRegistry'

// Sessões com o terminal aberto. Desativar encerra o shell e o Claude; ativar de novo abre um terminal novo.
export function useTerminalToggle() {
  const [terminalSessionIds, setTerminalSessionIds] = useState<number[]>([])

  const toggleTerminal = (sessionId: number) => {
    if (terminalSessionIds.includes(sessionId)) disposeTerminal(sessionId)
    setTerminalSessionIds(ids => ids.includes(sessionId) ? ids.filter(id => id !== sessionId) : [...ids, sessionId])
  }

  return { terminalSessionIds, toggleTerminal }
}
