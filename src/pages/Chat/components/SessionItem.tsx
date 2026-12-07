import { useState } from 'react'
import { MessageSquare, Trash2 } from 'lucide-react'
import { cn } from '../../../lib/utils'
import AutoNameBadge from './AutoNameBadge'
import RenameChatButton from './RenameChatButton'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface SessionItemProps {
  session: ChatSessionsControllerFind200Item
  isActive: boolean
  isPending: boolean
  onSelect: () => void
  onDelete: () => void
}

function stopPropagation(action: () => void) {
  return (e: React.MouseEvent) => { e.stopPropagation(); action() }
}

function DeleteConfirmation({ chatName, onConfirm, onCancel }: { chatName: string | undefined; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="flex items-center gap-1 w-full px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
      <span className="text-xs text-red-400 flex-1 truncate">Deletar "{chatName}"?</span>
      <button type="button" onClick={stopPropagation(onConfirm)} className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors flex-shrink-0">Sim</button>
      <button type="button" onClick={stopPropagation(onCancel)} className="text-xs px-2 py-0.5 rounded text-claude-muted hover:text-claude-text transition-colors flex-shrink-0">Não</button>
    </div>
  )
}

function SessionLabel({ chatName, isAutoName, isActive, isPending, onSelect }: { chatName: string | undefined; isAutoName: boolean; isActive: boolean; isPending: boolean; onSelect: () => void }) {
  const tone = isActive ? 'bg-overlay/15 text-claude-text font-medium' : 'text-claude-muted hover:bg-overlay/4 hover:text-claude-text'
  return (
    <button type="button" onClick={onSelect} className={cn('flex items-center gap-2 w-full px-2 py-1.5 rounded-lg text-[13px] text-left pr-14', tone)}>
      <div className="relative flex-shrink-0 self-center">
        <MessageSquare className="w-3.5 h-3.5" />
        {isPending && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-claude-primary animate-pulse" />}
      </div>
      <span className="truncate min-w-0">{chatName}</span>
      {isAutoName && <AutoNameBadge />}
    </button>
  )
}

export default function SessionItem({ session, isActive, isPending, onSelect, onDelete }: SessionItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (confirmDelete) return <DeleteConfirmation chatName={session.chatName} onConfirm={onDelete} onCancel={() => setConfirmDelete(false)} />

  return (
    <div className="group relative">
      <SessionLabel chatName={session.chatName} isAutoName={session.isAutoName ?? false} isActive={isActive} isPending={isPending} onSelect={onSelect} />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
        <RenameChatButton chatName={session.chatName ?? ''} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100" />
        <button
          type="button"
          onClick={stopPropagation(() => setConfirmDelete(true))}
          className="p-1 rounded-md text-claude-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
          title="Deletar chat"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
