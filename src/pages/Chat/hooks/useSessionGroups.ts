import { useMemo } from 'react'
import type { ChatSessionsControllerFind200Item, ProjectCategory } from '../../../api/generated/models'
import { useProjects } from '../../Projects/hooks/useProjects'
import { useProjectCategories } from '../../Projects/hooks/useProjectCategories'
import { buildSessionTree } from '../utils/buildSessionTree'

export type ProjectGroup = {
  key: string
  projectId?: number
  name: string
  sessions: ChatSessionsControllerFind200Item[]
}

export type CategoryGroup = {
  key: string
  category: ProjectCategory | null
  projects: ProjectGroup[]
}

export function useSessionGroups(sessions: ChatSessionsControllerFind200Item[]) {
  const { projects, isLoading: isLoadingProjects } = useProjects()
  const { categories, isLoading: isLoadingCategories } = useProjectCategories()

  const groups = useMemo(
    () => buildSessionTree(categories, projects, sessions),
    [categories, projects, sessions],
  )

  return { groups, categories, isLoading: isLoadingProjects || isLoadingCategories }
}
