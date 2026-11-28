import { useState } from 'react'
import type { ProjectCategory } from '../../../api/generated/models'
import type { CategoryFormValues } from '../components/CategoryForm'
import { useProjectCategories } from './useProjectCategories'
import { useLoading } from '../../../contexts/LoadingContext'
import { extractErrorMessage } from '../../Setup/errorMessage'
import { CATEGORY_MESSAGES } from '../constants/categories'

export function useCategoriesModal() {
  const { categories, createCategory, isCreating, updateCategory, isUpdating, deleteCategory, isDeleting } = useProjectCategories()
  const [editing, setEditing] = useState<ProjectCategory | null>(null)
  const { toastPromise } = useLoading()

  const handleSubmit = (data: CategoryFormValues, onSuccess: () => void) => {
    const payload = { name: data.name.trim(), color: data.color }
    const editingId = editing?.id
    const request = editingId !== undefined ? updateCategory(editingId, payload) : createCategory(payload)
    const promise = request.then((category) => {
      setEditing(null)
      onSuccess()
      return category
    })
    toastPromise(promise, {
      pending: editingId !== undefined ? CATEGORY_MESSAGES.updating : CATEGORY_MESSAGES.creating,
      success: editingId !== undefined ? CATEGORY_MESSAGES.updated : CATEGORY_MESSAGES.created,
      error: extractErrorMessage,
    })
  }

  const handleDelete = (id: number) => {
    if (editing?.id === id) setEditing(null)
    toastPromise(deleteCategory(id), {
      pending: CATEGORY_MESSAGES.deleting,
      success: CATEGORY_MESSAGES.deleted,
      error: extractErrorMessage,
    })
  }

  return {
    categories, editing, setEditing, handleSubmit, handleDelete,
    isSaving: isCreating || isUpdating, isDeleting,
  }
}
