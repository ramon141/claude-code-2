import { useState } from 'react'
import { Check } from 'lucide-react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import HighlightText from './HighlightText'
import PromptActions from './PromptActions'
import EditableContent from './EditableContent'
import { ContextFileTag } from './MessageBadges'
import { isDeletable, isEditable, isRetryable } from './messageStatus'

export interface UserBubbleProps {
  prompt: ChatSessionsControllerGetPrompts200Item
  searchQuery: string
  isCurrentMatch: boolean
  selectMode: boolean
  isSelected: boolean
  onUpdated?: () => void
  onDelete?: (id: number) => void
  onRetry?: (content: string, contextFiles: string[]) => void
  onToggleSelect?: (id: number) => void
}

function DeleteConfirmation({ content, onConfirm, onCancel }: { content: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="space-y-2">
      <p className="text-claude-text text-sm whitespace-pre-wrap">{content}</p>
      <div className="flex items-center justify-end gap-2 pt-1">
        <span className="text-xs text-red-400">Deletar este prompt?</span>
        <button type="button" onClick={onConfirm} className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">Sim</button>
        <button type="button" onClick={onCancel} className="text-xs px-2 py-0.5 rounded text-claude-muted hover:text-claude-text transition-colors">Não</button>
      </div>
    </div>
  )
}

function SelectCheckbox({ selected, onToggle }: { selected: boolean; onToggle: () => void }) {
  return (
    <div
      className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer ${selected ? 'bg-claude-primary border-claude-primary' : 'border-claude-muted bg-claude-bg'}`}
      onClick={onToggle}
    >
      {selected && <Check className="w-3 h-3 text-white" />}
    </div>
  )
}

function bubbleBorderClass(isCurrentMatch: boolean, isSelected: boolean): string {
  if (isCurrentMatch) return 'border-yellow-400/70 ring-2 ring-yellow-400/30'
  return isSelected ? 'border-claude-primary ring-2 ring-claude-primary/30' : 'border-claude-primary/30'
}

type Mode = 'view' | 'edit' | 'confirm-delete'

export default function UserBubble(props: UserBubbleProps) {
  const { prompt, searchQuery, isCurrentMatch, selectMode, isSelected, onUpdated, onDelete, onRetry, onToggleSelect } = props
  const [mode, setMode] = useState<Mode>('view')
  const files = prompt.contextFiles ?? []
  const content = prompt.content ?? ''
  const canDelete = isDeletable(prompt.status)
  const selectable = selectMode && canDelete
  const toggle = () => onToggleSelect?.(prompt.id!)
  const bubbleClass = `min-w-0 max-w-full [overflow-wrap:anywhere] bg-claude-primary/20 border rounded-2xl rounded-tr-sm px-4 py-3 transition-all ${bubbleBorderClass(isCurrentMatch, isSelected)} ${selectable ? 'cursor-pointer' : ''}`

  return (
    <div className="flex justify-end items-center gap-2">
      <div className="max-w-[80%] min-w-0 flex flex-col items-end gap-2">
        {files.length > 0 && (
          <div className="flex flex-wrap gap-1 justify-end">
            {files.map(path => <ContextFileTag key={path} path={path} />)}
          </div>
        )}
        {!selectMode && mode === 'view' && (
          <PromptActions
            onEdit={isEditable(prompt.status) ? () => setMode('edit') : undefined}
            onRetry={isRetryable(prompt.status) ? () => onRetry?.(content, files) : undefined}
            onDelete={canDelete ? () => setMode('confirm-delete') : undefined}
          />
        )}
        <div className={bubbleClass} onClick={selectable ? toggle : undefined}>
          {mode === 'edit' && <EditableContent promptId={prompt.id!} content={content} onCancel={() => setMode('view')} onSaved={() => { setMode('view'); onUpdated?.() }} />}
          {mode === 'confirm-delete' && <DeleteConfirmation content={content} onConfirm={() => { onDelete?.(prompt.id!); setMode('view') }} onCancel={() => setMode('view')} />}
          {mode === 'view' && <HighlightText text={content} query={searchQuery} className="text-claude-text text-sm whitespace-pre-wrap" />}
        </div>
      </div>
      {selectable && <SelectCheckbox selected={isSelected} onToggle={toggle} />}
    </div>
  )
}

