import { ChevronRight } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import { cn } from '../../../lib/utils'
import { UNCATEGORIZED_LABEL } from '../../Projects/constants/categories'

interface Props {
  category: ProjectCategory | null
  count: number
  isCollapsed: boolean
  hasPending: boolean
  onToggle: () => void
}

export default function SessionGroupHeader({ category, count, isCollapsed, hasPending, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!isCollapsed}
      title={isCollapsed ? 'Expandir' : 'Recolher'}
      className="flex items-center gap-2 w-full px-3 pt-3 pb-1 rounded-lg text-left group/header hover:text-claude-text"
    >
      <ChevronRight
        className={cn('w-3.5 h-3.5 text-claude-muted flex-shrink-0 transition-transform', !isCollapsed && 'rotate-90')}
      />
      {category && <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: category.color }} />}
      <span className="text-[13px] font-semibold uppercase tracking-wide text-claude-muted group-hover/header:text-claude-text truncate flex-1 transition-colors">
        {category?.name ?? UNCATEGORIZED_LABEL}
      </span>
      {isCollapsed && hasPending && (
        <span className="w-2 h-2 rounded-full bg-claude-primary animate-pulse flex-shrink-0" title="Há prompts em execução" />
      )}
      <span className="min-w-[22px] px-1.5 py-1 rounded-full bg-white/10 text-xs font-semibold leading-none text-center text-claude-text">{count}</span>
    </button>
  )
}
