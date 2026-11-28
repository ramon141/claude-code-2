import type { ChatSessionsControllerFind200Item, Project, ProjectCategory } from '../../../api/generated/models'
import type { CategoryGroup, ProjectGroup } from '../hooks/useSessionGroups'
import { PROJECT_GROUP_KEY_PREFIX, UNCATEGORIZED_GROUP_KEY, UNKNOWN_PROJECT_LABEL } from '../constants/sidebar'

type Session = ChatSessionsControllerFind200Item

const projectKey = (id: number | undefined) => `${PROJECT_GROUP_KEY_PREFIX}${id}`

function groupProjects(projects: Project[], sessions: Session[]): Map<string, ProjectGroup> {
  const byKey = new Map<string, ProjectGroup>(
    projects.map((p) => [projectKey(p.id), { key: projectKey(p.id), projectId: p.id, name: p.name, sessions: [] }]),
  )
  for (const session of sessions) {
    const key = projectKey(session.projectId)
    const group = byKey.get(key) ?? { key, name: session.projectName ?? UNKNOWN_PROJECT_LABEL, sessions: [] }
    group.sessions.push(session)
    byKey.set(key, group)
  }
  return byKey
}

function compareCategories(a: CategoryGroup, b: CategoryGroup): number {
  if (!a.category) return 1
  if (!b.category) return -1
  return a.category.name.localeCompare(b.category.name)
}

export function buildSessionTree(categories: ProjectCategory[], projects: Project[], sessions: Session[]): CategoryGroup[] {
  const byKey = new Map<string, CategoryGroup>(
    categories.map((c) => [String(c.id), { key: String(c.id), category: c, projects: [] }]),
  )
  const categoryKeyByProject = new Map(projects.map((p) => [projectKey(p.id), String(p.categoryId)]))
  const uncategorized: CategoryGroup = { key: UNCATEGORIZED_GROUP_KEY, category: null, projects: [] }

  for (const project of groupProjects(projects, sessions).values()) {
    const group = byKey.get(categoryKeyByProject.get(project.key) ?? UNCATEGORIZED_GROUP_KEY) ?? uncategorized
    group.projects.push(project)
  }

  const groups = [...byKey.values(), ...(uncategorized.projects.length > 0 ? [uncategorized] : [])]
  groups.forEach((group) => group.projects.sort((a, b) => a.name.localeCompare(b.name)))
  return groups.sort(compareCategories)
}
