import { useEffect, useRef } from 'react'
import '@xterm/xterm/css/xterm.css'
import { attachTerminal } from '../terminal/terminalRegistry'
import type { TerminalTarget } from '../terminal/terminalRegistry'
import { TERMINAL_OPTIONS } from '../terminal/terminal.constants'

export default function TerminalView({ sessionId, workingDirectory, claudeSessionId }: TerminalTarget) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const target = { sessionId, workingDirectory, claudeSessionId }
    return container ? attachTerminal(target, container) : undefined
  }, [sessionId, workingDirectory, claudeSessionId])

  return (
    <div className="flex-1 min-h-0 p-2" style={{ background: TERMINAL_OPTIONS.theme?.background }}>
      <div ref={containerRef} className="h-full w-full overflow-hidden" />
    </div>
  )
}
