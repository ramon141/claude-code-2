import { useState } from 'react'
import { MessageSquare, Trash2 } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import { useSessionGroups } from '../hooks/useSessionGroups'
import { useCollapsedGroups } from '../hooks/useCollapsedGroups'
import SessionGroupHeader from './SessionGroupHeader'

interface SessionItemProps {
  session: ChatSessionsControllerFind200Item
  isActive: boolean
  isPending: boolean
  onSelect: () => void
  onDelete: () => void
}

function SessionItem({ session, isActive, isPending, onSelect, onDelete }: SessionItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleDeleteClick = (e: React.MouseEvent) => { e.stopPropagation(); setConfirmDelete(true) }
  const handleConfirm = (e: React.MouseEvent) => { e.stopPropagation(); onDelete() }
  const handleCancel = (e: React.MouseEvent) => { e.stopPropagation(); setConfirmDelete(false) }

  if (confirmDelete) {
    return (
      <div className="flex items-center gap-1 w-full px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
        <span className="text-xs text-red-400 flex-1 truncate">Deletar "{session.chatName}"?</span>
        <button type="button" onClick={handleConfirm} className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors flex-shrink-0">Sim</button>
        <button type="button" onClick={handleCancel} className="text-xs px-2 py-0.5 rounded text-claude-muted hover:text-claude-text transition-colors flex-shrink-0">Não</button>
      </div>
    )
  }

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          'flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm transition-colors text-left pr-8',
          isActive ? 'bg-white/10 text-claude-text' : 'text-claude-muted hover:bg-white/6 hover:text-claude-text'
        )}
      >
        <div className="relative flex-shrink-0 self-center">
          <MessageSquare className="w-3.5 h-3.5" />
          {isPending && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-claude-primary animate-pulse" />}
        </div>
        <div className="min-w-0">
          <span className="truncate block">{session.chatName}</span>
          {session.projectName && (
            <span className="truncate block text-xs text-claude-muted/70 mt-0.5">
              {session.projectName}
            </span>
          )}
        </div>
      </button>
      <button
        type="button"
        onClick={handleDeleteClick}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-claude-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
        title="Deletar chat"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

function ListStatus({ isLoading, isEmpty }: { isLoading: boolean; isEmpty: boolean }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="w-5 h-5 border-2 border-claude-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  if (!isEmpty) return null
  return <p className="text-claude-muted text-xs text-center py-6 px-4">Nenhum chat ainda. Crie um novo!</p>
}

interface Props {
  sessions: ChatSessionsControllerFind200Item[]
  activeSessionIds: number[]
  isLoading: boolean
  onSelectSession: (session: ChatSessionsControllerFind200Item) => void
  onDeleteSession: (chatName: string) => Promise<void>
}

export default function SessionList({ sessions, activeSessionIds, isLoading, onSelectSession, onDeleteSession }: Props) {
  const { groups, hasCategories } = useSessionGroups(sessions)
  const { isCollapsed, toggleGroup } = useCollapsedGroups()

  const renderSession = (session: ChatSessionsControllerFind200Item) => (
    <SessionItem
      key={session.id}
      session={session}
      isActive={session.id !== undefined && activeSessionIds.includes(session.id)}
      isPending={session.hasPendingPrompts ?? false}
      onSelect={() => onSelectSession(session)}
      onDelete={() => onDeleteSession(session.chatName ?? '')}
    />
  )

  return (
    <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
      <ListStatus isLoading={isLoading} isEmpty={sessions.length === 0} />
      {!hasCategories && sessions.map(renderSession)}
      {hasCategories && groups.map((group) => (
        <div key={group.key} className="space-y-1">
          <SessionGroupHeader
            category={group.category}
            count={group.sessions.length}
            isCollapsed={isCollapsed(group.key)}
            hasPending={group.sessions.some((s) => s.hasPendingPrompts)}
            onToggle={() => toggleGroup(group.key)}
          />
          {!isCollapsed(group.key) && (
            <div className="pl-4 space-y-1">{group.sessions.map(renderSession)}</div>
          )}
        </div>
      ))}
    </div>
  )
}
