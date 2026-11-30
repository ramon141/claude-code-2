// Mantém os terminais vivos fora do React: trocar de chat, arrastar o painel ou
// mudar de página não encerra o shell. Só desativar o check ou excluir o chat.
import { Channel, invoke } from '@tauri-apps/api/core'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import {
  buildClaudeCommand,
  EXIT_MESSAGE,
  OPEN_ERROR_MESSAGE,
  RESTART_HINT,
  RESTART_KEY,
  TERMINAL_COMMANDS,
  TERMINAL_OPTIONS,
  TERMINAL_THEMES,
} from './terminal.constants'

type TerminalEvent = { kind: 'data'; bytes: number[] } | { kind: 'exit' }

export interface TerminalTarget {
  sessionId: number
  workingDirectory: string
  claudeSessionId: string | null
}

interface TerminalEntry {
  id: string
  cwd: string
  claudeSessionId: string | null
  terminal: Terminal
  fitAddon: FitAddon
  element: HTMLDivElement
  isRunning: boolean
}

const entries = new Map<number, TerminalEntry>()

function reportError(entry: TerminalEntry, error: string) {
  entry.terminal.write(`\r\n${OPEN_ERROR_MESSAGE}: ${error}\r\n`)
}

async function startShell(entry: TerminalEntry) {
  const onEvent = new Channel<TerminalEvent>()
  onEvent.onmessage = event => {
    if (event.kind === 'data') {
      entry.terminal.write(new Uint8Array(event.bytes))
      return
    }
    entry.isRunning = false
    entry.terminal.write(EXIT_MESSAGE)
  }
  entry.isRunning = true
  const { cols, rows } = entry.terminal
  try {
    await invoke(TERMINAL_COMMANDS.open, { id: entry.id, cwd: entry.cwd, cols, rows, onEvent })
    // Digitado no shell: ao sair do Claude, o terminal continua disponível.
    const data = buildClaudeCommand(entry.claudeSessionId)
    await invoke(TERMINAL_COMMANDS.write, { id: entry.id, data })
  } catch (error) {
    entry.isRunning = false
    reportError(entry, `${String(error)} (${RESTART_HINT})`)
  }
}

function handleInput(entry: TerminalEntry, data: string) {
  if (!entry.isRunning) {
    if (data === RESTART_KEY) void startShell(entry)
    return
  }
  invoke(TERMINAL_COMMANDS.write, { id: entry.id, data })
    .catch(error => reportError(entry, String(error)))
}

function createEntry({ sessionId, workingDirectory, claudeSessionId }: TerminalTarget): TerminalEntry {
  const terminal = new Terminal(TERMINAL_OPTIONS)
  const fitAddon = new FitAddon()
  terminal.loadAddon(fitAddon)
  const element = document.createElement('div')
  element.className = 'h-full w-full'
  const id = `session-${sessionId}`
  const cwd = workingDirectory
  const entry = { id, cwd, claudeSessionId, terminal, fitAddon, element, isRunning: false }
  terminal.onData(data => handleInput(entry, data))
  terminal.onResize(({ cols, rows }) => {
    if (!entry.isRunning) return
    invoke(TERMINAL_COMMANDS.resize, { id: entry.id, cols, rows })
      .catch(error => reportError(entry, String(error)))
  })
  entries.set(sessionId, entry)
  return entry
}

export function attachTerminal(target: TerminalTarget, container: HTMLElement): () => void {
  const existing = entries.get(target.sessionId)
  const entry = existing ?? createEntry(target)
  const cwd = target.workingDirectory
  // Vale para o próximo início do shell; o que já está rodando não é afetado.
  entry.claudeSessionId = target.claudeSessionId
  container.appendChild(entry.element)
  if (!existing) entry.terminal.open(entry.element)
  entry.fitAddon.fit()
  // Um shell que falhou ou encerrou reinicia sozinho quando a pasta do projeto muda.
  const isFolderChanged = !entry.isRunning && entry.cwd !== cwd
  if (isFolderChanged) entry.cwd = cwd
  if (!existing || isFolderChanged) void startShell(entry)
  entry.terminal.focus()

  const observer = new ResizeObserver(() => entry.fitAddon.fit())
  observer.observe(container)
  return () => {
    observer.disconnect()
    if (entry.element.parentElement === container) entry.element.remove()
  }
}

export function setTerminalTheme(sessionId: number, theme: 'light' | 'dark') {
  const entry = entries.get(sessionId)
  if (entry) entry.terminal.options.theme = TERMINAL_THEMES[theme]
}

export function disposeTerminal(sessionId: number) {
  const entry = entries.get(sessionId)
  if (!entry) return
  entries.delete(sessionId)
  entry.terminal.dispose()
  invoke(TERMINAL_COMMANDS.close, { id: entry.id })
    .catch(error => console.error(OPEN_ERROR_MESSAGE, error))
}
