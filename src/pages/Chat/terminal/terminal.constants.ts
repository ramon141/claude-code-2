import type { ITerminalOptions, ITheme } from '@xterm/xterm'

export const TERMINAL_COMMANDS = {
  open: 'terminal_open',
  write: 'terminal_write',
  resize: 'terminal_resize',
  close: 'terminal_close',
} as const

// Só fontes instaladas no sistema: no Linux, "Menlo" é trocada por uma fonte proporcional.
const FONT_FAMILY = navigator.userAgent.includes('Mac')
  ? 'Menlo, Monaco, monospace'
  : '"DejaVu Sans Mono", Consolas, monospace'

const MINIMUM_CONTRAST_RATIO = 4.5

export const TERMINAL_THEMES: Record<'light' | 'dark', ITheme> = {
  light: {
    background: '#ffffff',
    foreground: '#1a1a1a',
    cursor: '#1a1a1a',
    cursorAccent: '#ffffff',
    selectionBackground: '#c9ddf7',
  },
  dark: { background: '#1a1a1a', foreground: '#e5e5e5' },
}

export const TERMINAL_OPTIONS: ITerminalOptions = {
  cursorBlink: true,
  fontFamily: FONT_FAMILY,
  fontSize: 13,
  scrollback: 5000,
  // Ajusta cores do CLI que ficariam ilegíveis sobre o fundo do tema
  minimumContrastRatio: MINIMUM_CONTRAST_RATIO,
}

export const RESTART_KEY = '\r'
export const EXIT_MESSAGE = '\r\n[processo encerrado — pressione Enter para reiniciar]\r\n'
export const OPEN_ERROR_MESSAGE = 'Não foi possível abrir o terminal'
export const RESTART_HINT = 'pressione Enter para tentar novamente'

const CLAUDE_COMMAND = 'claude --dangerously-skip-permissions'
// O ID é digitado no shell, então só aceita o formato gerado pelo Claude.
const CLAUDE_SESSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]*$/

export function buildClaudeCommand(claudeSessionId: string | null): string {
  const isValid = claudeSessionId !== null && CLAUDE_SESSION_ID_PATTERN.test(claudeSessionId)
  const resume = isValid ? ` --resume ${claudeSessionId}` : ''
  return `${CLAUDE_COMMAND}${resume}${RESTART_KEY}`
}
