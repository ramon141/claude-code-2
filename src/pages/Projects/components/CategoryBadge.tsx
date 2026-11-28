import type { ProjectCategory } from '../../../api/generated/models'
import { UNCATEGORIZED_LABEL } from '../constants/categories'

interface Props {
  category?: ProjectCategory
}

export default function CategoryBadge({ category }: Props) {
  if (!category) {
    return <span className="text-xs text-claude-muted whitespace-nowrap">{UNCATEGORIZED_LABEL}</span>
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-claude-border text-xs text-claude-text whitespace-nowrap">
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: category.color }} />
      {category.name}
    </span>
  )
}
