import { Search, Download, CheckSquare, Square, GitBranch } from 'lucide-react'
import { Tooltip } from '../../../components/ui/Tooltip'

const ACTIVE_CLASS = 'text-claude-primary bg-claude-primary/10'
const IDLE_CLASS = 'text-claude-muted hover:text-claude-text hover:bg-claude-border'

export function SelectModeButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <Tooltip text="Selecionar mensagens" position="bottom" align="right">
      <button type="button" onClick={onToggle} className={`p-1.5 rounded-lg transition-colors ${active ? ACTIVE_CLASS : IDLE_CLASS}`}>
        {active ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
      </button>
    </Tooltip>
  )
}

export function GitIndicator({ hasGit }: { hasGit: boolean }) {
  return (
    <Tooltip text={hasGit ? 'Git disponível neste projeto' : 'Projeto sem git — diff não disponível'} position="bottom" align="right">
      <span className={`p-1.5 rounded-lg ${hasGit ? 'text-claude-primary' : 'text-claude-muted opacity-40'}`}>
        <GitBranch className="w-4 h-4" />
      </span>
    </Tooltip>
  )
}

export function ExportButton({ disabled, onExport }: { disabled: boolean; onExport: () => void }) {
  return (
    <Tooltip text="Exportar como Markdown" position="bottom" align="right">
      <button type="button" onClick={onExport} disabled={disabled}
        className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border disabled:opacity-30 disabled:cursor-not-allowed">
        <Download className="w-4 h-4" />
      </button>
    </Tooltip>
  )
}

export function SearchToggleButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} className={`p-1.5 rounded-lg transition-colors ${active ? ACTIVE_CLASS : IDLE_CLASS}`} title="Buscar no chat (Ctrl+F)">
      <Search className="w-4 h-4" />
    </button>
  )
}
