import { X } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import { useProjectCategories } from '../hooks/useProjectCategories'
import { useLoading } from '../../../contexts/LoadingContext'
import { extractErrorMessage } from '../../Setup/errorMessage'
import { CATEGORY_MESSAGES } from '../constants/categories'
import CategoryForm from './CategoryForm'
import type { CategoryFormValues } from './CategoryForm'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

interface Props {
  onCreated: (category: ProjectCategory) => void
  onClose: () => void
}

export default function CreateCategoryModal({ onCreated, onClose }: Props) {
  useEscapeKey(onClose)
  const { createCategory, isCreating } = useProjectCategories()
  const { toastPromise } = useLoading()

  const handleSubmit = (data: CategoryFormValues) => {
    const promise = createCategory({ name: data.name.trim(), color: data.color }).then((created) => {
      onCreated(created)
      return created
    })
    toastPromise(promise, {
      pending: CATEGORY_MESSAGES.creating,
      success: CATEGORY_MESSAGES.created,
      error: extractErrorMessage,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-claude-text">Nova Categoria</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <CategoryForm editing={null} isLoading={isCreating} onSubmit={handleSubmit} onCancelEdit={onClose} />
      </div>
    </div>
  )
}
