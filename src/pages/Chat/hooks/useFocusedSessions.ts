import { useChatSessionsControllerFind } from '../../../api/generated/api'
import { CATEGORY_FILTER_ALL } from '../../Projects/constants/categories'
import { useProjects } from '../../Projects/hooks/useProjects'
import { matchesCategoryFilter } from '../../Projects/utils/categoryFilter'
import { useSavedCategoryFocus } from './useCategoryFocus'

export function useFocusedSessions() {
  const { data: allSessions = [] } = useChatSessionsControllerFind()
  const { projects } = useProjects()
  const focus = useSavedCategoryFocus()
  const isFiltered = focus !== CATEGORY_FILTER_ALL

  const projectIds = new Set(
    projects.filter((p) => matchesCategoryFilter(p.categoryId, focus)).map((p) => p.id),
  )
  const sessions = isFiltered ? allSessions.filter((s) => projectIds.has(s.projectId)) : allSessions

  return { sessions, isFiltered, focus }
}
