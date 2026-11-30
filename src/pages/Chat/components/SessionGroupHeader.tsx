import { ChevronRight } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import { cn } from '../../../lib/utils'
import { UNCATEGORIZED_LABEL } from '../../Projects/constants/categories'
import { CREATE_PROJECT_LABEL, UNCATEGORIZED_COLOR } from '../constants/sidebar'
import AddButton from './AddButton'

interface Props {
  category: ProjectCategory | null
  count: number
  isCollapsed: boolean
  hasPending: boolean
  onToggle: () => void
  onCreateProject: () => void
}

export default function SessionGroupHeader({ category, count, isCollapsed, hasPending, onToggle, onCreateProject }: Props) {
  return (
    <div className="flex items-center gap-2 px-2 py-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!isCollapsed}
        title={isCollapsed ? 'Expandir' : 'Recolher'}
        className="flex items-center gap-2 flex-1 min-w-0 rounded-lg text-left group/header hover:text-claude-text"
      >
        <ChevronRight
          className={cn('w-3.5 h-3.5 text-claude-muted flex-shrink-0 transition-transform', !isCollapsed && 'rotate-90')}
        />
        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: category?.color ?? UNCATEGORIZED_COLOR }} />
        <span className="text-[13px] font-bold uppercase tracking-wider text-claude-text truncate flex-1">
          {category?.name ?? UNCATEGORIZED_LABEL}
        </span>
        {isCollapsed && hasPending && (
          <span className="w-2 h-2 rounded-full bg-claude-primary animate-pulse flex-shrink-0" title="Há prompts em execução" />
        )}
      </button>
      <AddButton label={CREATE_PROJECT_LABEL} onClick={onCreateProject} />
      <span className="min-w-[22px] px-1.5 py-1 rounded-full bg-overlay/10 text-xs font-semibold leading-none text-center text-claude-text">{count}</span>
    </div>
  )
}
