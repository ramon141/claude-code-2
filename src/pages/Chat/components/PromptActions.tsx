import { Pencil, RotateCcw, Trash2 } from 'lucide-react'

interface Props {
  onEdit?: () => void
  onRetry?: () => void
  onDelete?: () => void
}

const BUTTON_CLASS = 'p-1 rounded-md text-claude-muted hover:bg-claude-border transition-colors'
const ICON_CLASS = 'w-3.5 h-3.5'

export default function PromptActions({ onEdit, onRetry, onDelete }: Props) {
  if (!onEdit && !onRetry && !onDelete) return null

  return (
    <div className="flex justify-end gap-1">
      {onEdit && (
        <button type="button" onClick={onEdit} className={`${BUTTON_CLASS} hover:text-claude-text`} title="Editar prompt">
          <Pencil className={ICON_CLASS} />
        </button>
      )}
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${BUTTON_CLASS} hover:text-claude-primary`} title="Reenviar prompt">
          <RotateCcw className={ICON_CLASS} />
        </button>
      )}
      {onDelete && (
        <button type="button" onClick={onDelete} className={`${BUTTON_CLASS} hover:text-red-400`} title="Deletar prompt">
          <Trash2 className={ICON_CLASS} />
        </button>
      )}
    </div>
  )
}
