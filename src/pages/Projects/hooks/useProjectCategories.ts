import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  useProjectCategoriesControllerFind,
  useProjectCategoriesControllerCreate,
  useProjectCategoriesControllerUpdateById,
  useProjectCategoriesControllerDeleteById,
  getProjectCategoriesControllerFindQueryKey,
  getProjectsControllerFindQueryKey,
} from '../../../api/generated/api'
import type {
  ProjectCategory,
  ProjectCategoriesControllerCreateBody,
  ProjectCategoriesControllerUpdateByIdBody,
} from '../../../api/generated/models'

export function useProjectCategories() {
  const queryClient = useQueryClient()

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getProjectCategoriesControllerFindQueryKey() })

  const invalidateWithProjects = async () => {
    await invalidate()
    await queryClient.invalidateQueries({ queryKey: getProjectsControllerFindQueryKey() })
  }

  const { data: categories = [], isLoading } = useProjectCategoriesControllerFind()

  const { mutateAsync: create, isLoading: isCreating } = useProjectCategoriesControllerCreate({
    mutation: { onSuccess: invalidate },
  })
  const { mutateAsync: update, isLoading: isUpdating } = useProjectCategoriesControllerUpdateById({
    mutation: { onSuccess: invalidate },
  })
  const { mutateAsync: remove, isLoading: isDeleting } = useProjectCategoriesControllerDeleteById({
    mutation: { onSuccess: invalidateWithProjects },
  })

  const categoryById = useMemo(
    () => new Map<number, ProjectCategory>(categories.flatMap((c) => (c.id !== undefined ? [[c.id, c]] : []))),
    [categories],
  )

  return {
    categories,
    categoryById,
    isLoading,
    createCategory: (data: ProjectCategoriesControllerCreateBody) => create({ data }),
    isCreating,
    updateCategory: (id: number, data: ProjectCategoriesControllerUpdateByIdBody) => update({ id, data }),
    isUpdating,
    deleteCategory: (id: number) => remove({ id }),
    isDeleting,
  }
}
