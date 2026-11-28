import { Search, X } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import type { CategoryFilter } from '../constants/categories'
import CategoryFilterSelect from './CategoryFilterSelect'

const SEARCH_INPUT_CLASS =
  'w-full h-9 pl-9 pr-8 bg-claude-surface border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

interface Props {
  search: string
  onSearchChange: (value: string) => void
  categoryFilter: CategoryFilter
  categories: ProjectCategory[]
  onCategoryFilterChange: (value: CategoryFilter) => void
}

export default function ProjectsToolbar({ search, onSearchChange, categoryFilter, categories, onCategoryFilterChange }: Props) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-claude-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar projeto pelo nome..."
          className={SEARCH_INPUT_CLASS}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            title="Limpar busca"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-claude-muted hover:text-claude-text transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <CategoryFilterSelect value={categoryFilter} categories={categories} onChange={onCategoryFilterChange} />
    </div>
  )
}
