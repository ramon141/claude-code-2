import MessageList from './MessageList'
import ChatInput from './ChatInput'
import QuestionPanel from './QuestionPanel'
import ChatSearch from './ChatSearch'
import ChatHeader from './ChatHeader'
import SelectionBar from './SelectionBar'
import { usePrompts } from '../hooks/usePrompts'
import { usePendingQuestion } from '../hooks/usePendingQuestion'
import { useFileDrop } from '../hooks/useFileDrop'
import { useMultiSelect } from '../hooks/useMultiSelect'
import { useChatSearchPanel } from '../hooks/useChatSearchPanel'
import { useMessageHandlers } from '../hooks/useMessageHandlers'
import { usePreviousTokensTotals } from '../hooks/usePreviousTokensTotals'
import { useProjectsControllerFindById } from '../../../api/generated/api'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface Props {
  session: ChatSessionsControllerFind200Item
  onOpenSidebar: () => void
  isFocused: boolean
}

function DropOverlay() {
  return (
    <div className="absolute animate-fade-in inset-0 z-10 bg-claude-primary/10 border-2 border-dashed border-claude-primary rounded-lg pointer-events-none flex items-center justify-center">
      <p className="text-claude-primary text-sm font-medium">Solte para anexar arquivo</p>
    </div>
  )
}

export default function ActiveChat({ session, onOpenSidebar, isFocused }: Props) {
  const { data: project } = useProjectsControllerFindById(session.projectId ?? 0, { query: { enabled: !!session.projectId } })
  const chat = usePrompts(session)
  const { prompts } = chat
  const pending = usePendingQuestion(prompts)
  const selection = useMultiSelect()
  const files = useFileDrop()
  const searchPanel = useChatSearchPanel(prompts, isFocused)
  const handlers = useMessageHandlers({ ...chat, ...selection, selectedIds: selection.selectedIds, clearFiles: files.clearFiles })
  const previousTokensTotals = usePreviousTokensTotals(prompts)
  const workingDirectory = project?.workDir ?? session.workingDirectory ?? ''
  const { search, showSearch } = searchPanel

  return (
    <div className="flex-1 flex flex-col bg-claude-bg min-h-0 min-w-0 relative" onDragOver={files.handleDragOver} onDragLeave={files.handleDragLeave} onDrop={files.handleDrop}>
      {files.isDragging && <DropOverlay />}
      <ChatHeader session={session} prompts={prompts} projectWorkDir={project?.workDir} workingDirectory={workingDirectory} selectMode={selection.selectMode} showSearch={showSearch}
        onToggleSelectMode={selection.toggleSelectMode} onToggleSearch={searchPanel.toggleSearch} onOpenSidebar={onOpenSidebar} />
      {selection.selectMode && selection.selectedIds.size > 0 && (
        <SelectionBar count={selection.selectedIds.size} onDelete={handlers.handleDeleteSelected} onCancel={selection.clearSelection} />
      )}
      {showSearch && (
        <ChatSearch query={search.query} isPending={search.isPending} onQueryChange={search.setQuery} totalMatches={search.totalMatches} currentIndex={search.currentIndex} onNext={search.goNext} onPrev={search.goPrev} onClose={searchPanel.closeSearch} />
      )}
      <MessageList chatName={session.chatName ?? ''} prompts={prompts} isLoading={chat.isLoading} previousTokensTotals={previousTokensTotals} searchQuery={search.activeQuery}
        currentMatchId={search.currentMatchId} selectMode={selection.selectMode} selectedIds={selection.selectedIds} onUpdated={chat.refetchPrompts} onDelete={chat.deletePrompt}
        onRetry={handlers.handleRetry} onCancel={handlers.handleCancel} onToggleSelect={selection.toggleId} sendSignal={handlers.sendSignal} />
      {pending.question && <QuestionPanel key={pending.question.questionId} question={pending.question} isSubmitting={pending.isAnswering} onAnswer={pending.answer} />}
      <ChatInput onSend={handlers.handleSend} disabled={chat.isSending} attachedFiles={files.attachedFiles} onAttachFiles={files.addFiles} onRemoveFile={files.removeFile}
        currentChatName={session.chatName ?? null} workingDirectory={workingDirectory || null} />
    </div>
  )
}
