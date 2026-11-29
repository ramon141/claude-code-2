import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { ProjectCategory } from '../../../api/generated/models'
import { useProjectCategories } from '../../Projects/hooks/useProjectCategories'
import { CATEGORY_FILTER_ALL, CATEGORY_FILTER_NONE } from '../../Projects/constants/categories'
import type { CategoryFilter } from '../../Projects/constants/categories'
import { CATEGORY_FOCUS_STORAGE_KEY } from '../constants/sidebar'

export type CategoryFocusValues = { category: CategoryFilter }

function loadFocus(): CategoryFilter {
  const stored = localStorage.getItem(CATEGORY_FOCUS_STORAGE_KEY)
  if (stored === CATEGORY_FILTER_NONE) return CATEGORY_FILTER_NONE
  const id = Number(stored)
  return Number.isInteger(id) && id > 0 ? id : CATEGORY_FILTER_ALL
}

export function saveFocus(filter: CategoryFilter) {
  localStorage.setItem(CATEGORY_FOCUS_STORAGE_KEY, String(filter))
}

function resolveFocus(selected: CategoryFilter, categories: ProjectCategory[]): CategoryFilter {
  const isRemoved = typeof selected === 'number' && !categories.some((c) => c.id === selected)
  return isRemoved ? CATEGORY_FILTER_ALL : selected
}

export function useSavedCategoryFocus(): CategoryFilter {
  const { categories } = useProjectCategories()
  const [saved] = useState(loadFocus)
  return resolveFocus(saved, categories)
}

export function useCategoryFocus(categories: ProjectCategory[]) {
  const { control } = useForm<CategoryFocusValues>({ defaultValues: { category: loadFocus() } })
  const selected = useWatch({ control, name: 'category' })

  return { control, focus: resolveFocus(selected, categories) }
}
