import type { ReactNode } from 'react'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import type { CategoryGroup, ProjectGroup } from '../hooks/useSessionGroups'
import { EMPTY_CATEGORY_LABEL, EMPTY_PROJECT_LABEL, UNCATEGORIZED_COLOR } from '../constants/sidebar'
import SessionGroupHeader from './SessionGroupHeader'
import ProjectGroupHeader from './ProjectGroupHeader'

interface TreeProps {
  isCollapsed: (key: string) => boolean
  onToggle: (key: string) => void
  onCreateProject: (categoryId?: number) => void
  onCreateChat: (projectId: number) => void
  onQuickCreateChat: (projectId: number) => void
  renderSession: (session: ChatSessionsControllerFind200Item) => ReactNode
}

const hasPendingPrompts = (sessions: ChatSessionsControllerFind200Item[]) =>
  sessions.some((s) => s.hasPendingPrompts)

function EmptyHint({ label }: { label: string }) {
  return <p className="px-3 py-1 text-xs text-claude-muted">{label}</p>
}

type ProjectNodeProps = TreeProps & { project: ProjectGroup; color: string }

function ProjectNode({ project, color, isCollapsed, onToggle, onCreateChat, onQuickCreateChat, renderSession }: ProjectNodeProps) {
  const collapsed = isCollapsed(project.key)
  const { projectId } = project

  const createChat = (create: (id: number) => void, id: number) => {
    if (collapsed) onToggle(project.key)
    create(id)
  }

  return (
    <div className="space-y-1">
      <ProjectGroupHeader
        name={project.name}
        color={color}
        count={project.sessions.length}
        isCollapsed={collapsed}
        hasPending={hasPendingPrompts(project.sessions)}
        onToggle={() => onToggle(project.key)}
        onCreateChat={projectId !== undefined ? () => createChat(onCreateChat, projectId) : undefined}
        onQuickCreateChat={projectId !== undefined ? () => createChat(onQuickCreateChat, projectId) : undefined}
      />
      {!collapsed && (
        <div className="ml-[19px] pl-2 border-l border-claude-border space-y-0.5">
          {project.sessions.length === 0 && <EmptyHint label={EMPTY_PROJECT_LABEL} />}
          {project.sessions.map(renderSession)}
        </div>
      )}
    </div>
  )
}

export default function CategoryTree({ group, ...tree }: TreeProps & { group: CategoryGroup }) {
  const collapsed = tree.isCollapsed(group.key)
  const sessions = group.projects.flatMap((p) => p.sessions)
  const color = group.category?.color ?? UNCATEGORIZED_COLOR

  const createProject = () => {
    if (collapsed) tree.onToggle(group.key)
    tree.onCreateProject(group.category?.id)
  }

  return (
    <div className="py-2 border-b border-claude-border">
      <SessionGroupHeader
        category={group.category}
        count={sessions.length}
        isCollapsed={collapsed}
        hasPending={hasPendingPrompts(sessions)}
        onToggle={() => tree.onToggle(group.key)}
        onCreateProject={createProject}
      />
      {!collapsed && (
        <div className="ml-[15px] mt-1 pl-1 border-l-2 space-y-1" style={{ borderColor: color }}>
          {group.projects.length === 0 && <EmptyHint label={EMPTY_CATEGORY_LABEL} />}
          {group.projects.map((project) => <ProjectNode key={project.key} project={project} color={color} {...tree} />)}
        </div>
      )}
    </div>
  )
}
