import { X, Pencil, Trash2 } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import { useCategoriesModal } from '../hooks/useCategoriesModal'
import CategoryForm from './CategoryForm'
import CategoryBadge from './CategoryBadge'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

interface RowProps {
  category: ProjectCategory
  onEdit: () => void
  onDelete: () => void
  isDeleting: boolean
}

function CategoryRow({ category, onEdit, onDelete, isDeleting }: RowProps) {
  return (
    <li className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-overlay/4">
      <CategoryBadge category={category} />
      <div className="flex items-center gap-1">
        <button type="button" onClick={onEdit} className="p-1.5 text-claude-muted hover:text-claude-text hover:bg-overlay/6 rounded-lg transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          title="Deletar (os projetos ficam sem categoria)"
          className="p-1.5 text-claude-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </li>
  )
}

interface Props {
  onClose: () => void
}

export default function CategoriesModal({ onClose }: Props) {
  useEscapeKey(onClose)
  const { categories, editing, setEditing, handleSubmit, handleDelete, isSaving, isDeleting } = useCategoriesModal()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-claude-text">Categorias</h2>
          <button onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <CategoryForm
          editing={editing}
          isLoading={isSaving}
          onSubmit={handleSubmit}
          onCancelEdit={() => setEditing(null)}
        />

        <ul className="mt-5 max-h-72 overflow-y-auto space-y-0.5">
          {categories.length === 0 && (
            <p className="text-sm text-claude-muted text-center py-4">Nenhuma categoria ainda.</p>
          )}
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              onEdit={() => setEditing(category)}
              onDelete={() => category.id !== undefined && handleDelete(category.id)}
              isDeleting={isDeleting}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}
