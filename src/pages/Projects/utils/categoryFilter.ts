import { CATEGORY_FILTER_ALL, CATEGORY_FILTER_NONE } from '../constants/categories'
import type { CategoryFilter } from '../constants/categories'

export function matchesCategoryFilter(categoryId: number | null | undefined, filter: CategoryFilter): boolean {
  if (filter === CATEGORY_FILTER_ALL) return true
  if (filter === CATEGORY_FILTER_NONE) return categoryId == null
  return categoryId === filter
}

export function matchesNameSearch(name: string, search: string): boolean {
  const term = search.trim().toLocaleLowerCase()
  return term === '' || name.toLocaleLowerCase().includes(term)
}
