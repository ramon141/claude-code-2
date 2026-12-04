import { useEffect, useRef, useState } from 'react'
import { Menu, Bell, BellOff, BellRing, Copy, ChevronDown, Code2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { invoke } from '@tauri-apps/api/core'
import { Tooltip } from '../../../components/ui/Tooltip'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

interface AlertButtonProps {
  alertEnabled: boolean
  isAlarming: boolean
  onToggle: () => void
  onDismiss: () => void
}

export function AlertButton({ alertEnabled, isAlarming, onToggle, onDismiss }: AlertButtonProps) {
  if (isAlarming) {
    return (
      <Tooltip text="Fila finalizada! Clique para parar" position="bottom" align="right">
        <button type="button" onClick={onDismiss} className="p-1.5 rounded-lg transition-colors text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 animate-pulse">
          <BellRing className="w-4 h-4" />
        </button>
      </Tooltip>
    )
  }
  if (alertEnabled) {
    return (
      <Tooltip text="Alerta ativado — clique para desativar" position="bottom" align="right">
        <button type="button" onClick={onToggle} className="p-1.5 rounded-lg transition-colors text-claude-primary bg-claude-primary/10 hover:bg-claude-primary/20">
          <Bell className="w-4 h-4" />
        </button>
      </Tooltip>
    )
  }
  return (
    <Tooltip text="Ativar alerta ao fim da fila" position="bottom" align="right">
      <button type="button" onClick={onToggle} className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border">
        <BellOff className="w-4 h-4" />
      </button>
    </Tooltip>
  )
}

function formatTokens(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}

// Cada turno reenvia o histórico inteiro pra CLI, então inputTokens já é cumulativo
// (não soma entre turnos — o último turno completo já representa o total da conversa).
export function tokensTotal(p: ChatSessionsControllerGetPrompts200Item): number | null {
  if (p.inputTokens == null && p.outputTokens == null) return null
  return (p.inputTokens ?? 0) + (p.outputTokens ?? 0)
}

export function ChatTokensTotal({ prompts }: { prompts: ChatSessionsControllerGetPrompts200Item[] }) {
  const last = [...prompts].reverse().map(tokensTotal).find(t => t !== null) ?? null
  if (!last) return null
  return (
    <Tooltip text="Total de tokens usados nesta conversa (contexto acumulado)" position="bottom" align="left">
      <span className="text-claude-muted text-xs font-mono px-2 py-1 rounded-lg bg-claude-surface border border-claude-border flex-shrink-0">
        {formatTokens(last)} tok
      </span>
    </Tooltip>
  )
}

export function HamburgerButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="md:hidden p-1.5 text-claude-muted hover:text-claude-text transition-colors mr-2">
      <Menu className="w-5 h-5" />
    </button>
  )
}

type Editor = 'vscode' | 'cursor'

const EDITOR_LABELS: Record<Editor, string> = {
  vscode: 'VS Code',
  cursor: 'Cursor',
}

async function openInEditor(path: string, editor: Editor) {
  try {
    await invoke('open_in_editor', { path, editor })
  } catch (error) {
    toast.error(typeof error === 'string' ? error : `Não foi possível abrir o ${EDITOR_LABELS[editor]}`)
  }
}

export function CopySessionIdButton({ sessionId }: { sessionId: string | null | undefined }) {
  const handleCopy = () => {
    if (!sessionId) {
      toast.error('Este chat ainda não tem Session ID.')
      return
    }
    navigator.clipboard.writeText(sessionId)
    toast.success('Session ID copiado!')
  }
  return (
    <Tooltip text="Copiar Session ID" position="bottom" align="right">
      <button type="button" onClick={handleCopy}
        className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border">
        <Copy className="w-4 h-4" />
      </button>
    </Tooltip>
  )
}

const EDITOR_KEYS: Editor[] = ['vscode', 'cursor']

// Fecha o menu ao clicar fora do elemento referenciado.
function useClickOutside(ref: React.RefObject<HTMLElement>, active: boolean, onOutside: () => void): void {
  useEffect(() => {
    if (!active) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [active, ref, onOutside])
}

function EditorMenu({ onPick }: { onPick: (editor: Editor) => void }) {
  return (
    <div className="absolute animate-popover-in origin-top-right right-0 top-full mt-1 w-32 bg-claude-surface border border-claude-border rounded-lg shadow-xl z-30 overflow-hidden">
      {EDITOR_KEYS.map(editor => (
        <button key={editor} type="button" onClick={() => onPick(editor)}
          className="w-full text-left px-3 py-1.5 text-xs text-claude-text hover:bg-claude-border transition-colors">
          {EDITOR_LABELS[editor]}
        </button>
      ))}
    </div>
  )
}

export function OpenEditorButton({ workingDirectory }: { workingDirectory: string | undefined }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, open, () => setOpen(false))

  const handleOpen = (editor: Editor) => {
    setOpen(false)
    if (!workingDirectory) {
      toast.error('Pasta do projeto não encontrada para este chat.')
      return
    }
    openInEditor(workingDirectory, editor)
  }

  return (
    <div className="relative" ref={ref}>
      <Tooltip text="Abrir pasta do projeto no editor" position="bottom" align="right">
        <button type="button" onClick={() => setOpen(v => !v)}
          className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border flex items-center">
          <Code2 className="w-4 h-4" />
          <ChevronDown className="w-3 h-3" />
        </button>
      </Tooltip>
      {open && <EditorMenu onPick={handleOpen} />}
    </div>
  )
}
