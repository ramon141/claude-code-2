import { useEffect, useRef } from 'react'
import '@xterm/xterm/css/xterm.css'
import { attachTerminal, setTerminalTheme } from '../terminal/terminalRegistry'
import type { TerminalTarget } from '../terminal/terminalRegistry'
import { TERMINAL_THEMES } from '../terminal/terminal.constants'
import { useTheme } from '../../../contexts/ThemeContext'

export default function TerminalView({ sessionId, workingDirectory, claudeSessionId }: TerminalTarget) {
  const containerRef = useRef<HTMLDivElement>(null)

  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const container = containerRef.current
    const target = { sessionId, workingDirectory, claudeSessionId }
    return container ? attachTerminal(target, container) : undefined
  }, [sessionId, workingDirectory, claudeSessionId])

  // Depois do efeito acima, para o terminal recém-criado já existir.
  useEffect(() => {
    setTerminalTheme(sessionId, resolvedTheme)
  }, [sessionId, resolvedTheme])

  return (
    <div className="flex-1 min-h-0 p-2" style={{ background: TERMINAL_THEMES[resolvedTheme].background }}>
      <div ref={containerRef} className="h-full w-full overflow-hidden" />
    </div>
  )
}
