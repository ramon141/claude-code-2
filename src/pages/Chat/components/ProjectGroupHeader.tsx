import { ChevronRight, Folder } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { CREATE_CHAT_LABEL, QUICK_CREATE_CHAT_LABEL } from '../constants/sidebar'
import AddButton from './AddButton'
import QuickAddIcon from './QuickAddIcon'

interface Props {
  name: string
  color: string
  count: number
  isCollapsed: boolean
  hasPending: boolean
  onToggle: () => void
  onCreateChat?: () => void
  onQuickCreateChat?: () => void
}

export default function ProjectGroupHeader({ name, color, count, isCollapsed, hasPending, onToggle, onCreateChat, onQuickCreateChat }: Props) {
  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-lg text-sm text-claude-text hover:bg-overlay/6 transition-colors">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!isCollapsed}
        title={name}
        className="flex items-center gap-2 flex-1 min-w-0 py-0.5 text-left"
      >
        <ChevronRight className={cn('w-3.5 h-3.5 text-claude-muted flex-shrink-0 transition-transform', !isCollapsed && 'rotate-90')} />
        <Folder className="w-4 h-4 flex-shrink-0" style={{ color }} />
        <span className="truncate flex-1 font-semibold">{name}</span>
        {isCollapsed && hasPending && (
          <span className="w-2 h-2 rounded-full bg-claude-primary animate-pulse flex-shrink-0" title="Há prompts em execução" />
        )}
      </button>
      <div className="flex items-center flex-shrink-0 -mx-1">
        {onQuickCreateChat && <AddButton label={QUICK_CREATE_CHAT_LABEL} onClick={onQuickCreateChat} icon={<QuickAddIcon />} />}
        {onCreateChat && <AddButton label={CREATE_CHAT_LABEL} onClick={onCreateChat} />}
      </div>
      <span className="min-w-[22px] text-center text-xs text-claude-muted flex-shrink-0">{count}</span>
    </div>
  )
}
