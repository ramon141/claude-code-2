import { Trash2 } from 'lucide-react'

interface Props {
  count: number
  onDelete: () => void
  onCancel: () => void
}

export default function SelectionBar({ count, onDelete, onCancel }: Props) {
  return (
    <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-3 flex-shrink-0">
      <span className="text-red-400 text-xs flex-1">{count} selecionado{count > 1 ? 's' : ''}</span>
      <button type="button" onClick={onDelete}
        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
        <Trash2 className="w-3.5 h-3.5" />Deletar
      </button>
      <button type="button" onClick={onCancel} className="text-xs text-claude-muted hover:text-claude-text transition-colors">Cancelar</button>
    </div>
  )
}
