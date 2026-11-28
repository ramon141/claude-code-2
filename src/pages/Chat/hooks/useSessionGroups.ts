import { useMemo } from 'react'
import type { ChatSessionsControllerFind200Item, ProjectCategory } from '../../../api/generated/models'
import { useProjects } from '../../Projects/hooks/useProjects'
import { useProjectCategories } from '../../Projects/hooks/useProjectCategories'
import { UNCATEGORIZED_GROUP_KEY } from '../constants/sidebar'

export type SessionGroup = {
  key: string
  category: ProjectCategory | null
  sessions: ChatSessionsControllerFind200Item[]
}

function compareGroups(a: SessionGroup, b: SessionGroup): number {
  if (!a.category) return 1
  if (!b.category) return -1
  return a.category.name.localeCompare(b.category.name)
}

export function useSessionGroups(sessions: ChatSessionsControllerFind200Item[]) {
  const { projects } = useProjects()
  const { categories, categoryById } = useProjectCategories()

  const groups = useMemo(() => {
    const categoryIdByProject = new Map(projects.map((p) => [p.id, p.categoryId ?? null]))
    const byKey = new Map<string, SessionGroup>()
    for (const session of sessions) {
      const categoryId = categoryIdByProject.get(session.projectId) ?? null
      const category = categoryId !== null ? categoryById.get(categoryId) ?? null : null
      const key = category ? String(category.id) : UNCATEGORIZED_GROUP_KEY
      const group = byKey.get(key) ?? { key, category, sessions: [] }
      group.sessions.push(session)
      byKey.set(key, group)
    }
    return [...byKey.values()].sort(compareGroups)
  }, [sessions, projects, categoryById])

  return { groups, hasCategories: categories.length > 0 }
}
