import { ChevronDown } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ProjectCategory } from '../../../api/generated/models'
import { CATEGORY_FILTER_ALL, CATEGORY_FILTER_NONE, UNCATEGORIZED_LABEL } from '../constants/categories'
import type { CategoryFilter } from '../constants/categories'

const SELECT_CLASS =
  'h-9 pl-3 pr-8 bg-claude-surface border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 transition-all appearance-none cursor-pointer ' +
  '[&>option]:bg-claude-surface [&>option]:text-claude-text'

function parseFilter(value: string): CategoryFilter {
  if (value === CATEGORY_FILTER_ALL || value === CATEGORY_FILTER_NONE) return value
  return Number(value)
}

interface Props {
  value: CategoryFilter
  categories: ProjectCategory[]
  onChange: (value: CategoryFilter) => void
  className?: string
}

export default function CategoryFilterSelect({ value, categories, onChange, className }: Props) {
  return (
    <div className="relative">
      <select value={String(value)} onChange={(e) => onChange(parseFilter(e.target.value))} className={cn(SELECT_CLASS, className)}>
        <option value={CATEGORY_FILTER_ALL}>Todas as categorias</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>{category.name}</option>
        ))}
        <option value={CATEGORY_FILTER_NONE}>{UNCATEGORIZED_LABEL}</option>
      </select>
      <ChevronDown className="w-4 h-4 text-claude-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  )
}
