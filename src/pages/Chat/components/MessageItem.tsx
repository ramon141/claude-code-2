import { memo } from 'react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import UserBubble from './UserBubble'
import AssistantReply from './AssistantReply'

interface Props {
  prompt: ChatSessionsControllerGetPrompts200Item
  previousTokensTotal?: number | null
  onUpdated?: () => void
  onDelete?: (id: number) => void
  onRetry?: (content: string, contextFiles: string[]) => void
  onCancel?: (id: number) => void
  searchQuery?: string
  isCurrentMatch?: boolean
  selectMode?: boolean
  isSelected?: boolean
  onToggleSelect?: (id: number) => void
}

function outputMatches(output: string | null | undefined, query: string): boolean {
  return !!query.trim() && (output ?? '').toLowerCase().includes(query.toLowerCase())
}

function MessageItem({ prompt, previousTokensTotal, onCancel, searchQuery = '', isCurrentMatch = false, selectMode = false, isSelected = false, ...bubbleHandlers }: Props) {
  return (
    <div className="space-y-3" data-prompt-id={prompt.id}>
      <UserBubble prompt={prompt} searchQuery={searchQuery} isCurrentMatch={isCurrentMatch} selectMode={selectMode} isSelected={isSelected} {...bubbleHandlers} />
      <AssistantReply prompt={prompt} previousTokensTotal={previousTokensTotal} outputMatchesQuery={outputMatches(prompt.output, searchQuery)} onCancel={onCancel} />
    </div>
  )
}

export default memo(MessageItem)
