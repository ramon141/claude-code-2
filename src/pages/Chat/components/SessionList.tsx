import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import { useSessionGroups } from '../hooks/useSessionGroups'
import { useCollapsedGroups } from '../hooks/useCollapsedGroups'
import { useCategoryFocus } from '../hooks/useCategoryFocus'
import { CATEGORY_FILTER_ALL } from '../../Projects/constants/categories'
import { matchesCategoryFilter } from '../../Projects/utils/categoryFilter'
import { EMPTY_FOCUS_LABEL, EMPTY_SIDEBAR_LABEL } from '../constants/sidebar'
import CategoryFocusSelect from './CategoryFocusSelect'
import SessionItem from './SessionItem'
import CategoryTree from './CategoryTree'
import CreateCategoryButton from './CreateCategoryButton'
import NewProjectModal from './NewProjectModal'

type ProjectDraft = { categoryId?: number } | null

function ListStatus({ isLoading, isEmpty, emptyLabel }: { isLoading: boolean; isEmpty: boolean; emptyLabel: string }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="w-5 h-5 border-2 border-claude-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  if (!isEmpty) return null
  return <p className="text-claude-muted text-xs text-center py-6 px-4">{emptyLabel}</p>
}

const renderSession = (
  activeSessionIds: number[],
  onSelect: Props['onSelectSession'],
  onDelete: Props['onDeleteSession'],
) => (session: ChatSessionsControllerFind200Item) => (
  <SessionItem
    key={session.id}
    session={session}
    isActive={session.id !== undefined && activeSessionIds.includes(session.id)}
    isPending={session.hasPendingPrompts ?? false}
    onSelect={() => onSelect(session)}
    onDelete={() => onDelete(session.chatName ?? '')}
  />
)

interface Props {
  sessions: ChatSessionsControllerFind200Item[]
  activeSessionIds: number[]
  isLoading: boolean
  onSelectSession: (session: ChatSessionsControllerFind200Item) => void
  onDeleteSession: (chatName: string) => Promise<void>
  onNewChatInProject: (projectId: number) => void
  onQuickChatInProject: (projectId: number) => void
}

export default function SessionList({ sessions, activeSessionIds, isLoading, onSelectSession, onDeleteSession, onNewChatInProject, onQuickChatInProject }: Props) {
  const { groups, categories, isLoading: isLoadingGroups } = useSessionGroups(sessions)
  const { control, focus } = useCategoryFocus(categories)
  const visibleGroups = groups.filter((group) => matchesCategoryFilter(group.category?.id, focus))
  const { isCollapsed, toggleGroup } = useCollapsedGroups()
  const loading = isLoading || isLoadingGroups
  const [projectDraft, setProjectDraft] = useState<ProjectDraft>(null)

  return (
    <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
      {!loading && <CategoryFocusSelect control={control} focus={focus} categories={categories} />}
      <ListStatus
        isLoading={loading}
        isEmpty={visibleGroups.length === 0}
        emptyLabel={focus === CATEGORY_FILTER_ALL ? EMPTY_SIDEBAR_LABEL : EMPTY_FOCUS_LABEL}
      />
      {!loading && visibleGroups.map((group) => (
        <CategoryTree
          key={group.key}
          group={group}
          isCollapsed={isCollapsed}
          onToggle={toggleGroup}
          renderSession={renderSession(activeSessionIds, onSelectSession, onDeleteSession)}
          onCreateProject={(categoryId) => setProjectDraft({ categoryId })}
          onCreateChat={onNewChatInProject}
          onQuickCreateChat={onQuickChatInProject}
        />
      ))}
      {!loading && <CreateCategoryButton />}
      {projectDraft && createPortal(
        <NewProjectModal defaultCategoryId={projectDraft.categoryId} onClose={() => setProjectDraft(null)} />,
        document.body,
      )}
    </div>
  )
}
