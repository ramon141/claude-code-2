import { useEffect, useCallback, useState, useMemo, useRef } from 'react'
import { MessageSquare, Search, Download, CheckSquare, Square, Trash2, GitBranch } from 'lucide-react'
import { Tooltip } from '../../../components/ui/Tooltip'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import ChatSearch from './ChatSearch'
import { AlertButton, ChatTokensTotal, CopySessionIdButton, HamburgerButton, OpenEditorButton, tokensTotal } from './ChatHeaderActions'
import { usePrompts } from '../hooks/usePrompts'
import { useFileDrop } from '../hooks/useFileDrop'
import { useChatSearch } from '../hooks/useChatSearch'
import { useFindShortcut } from '../hooks/useFindShortcut'
import { useChatAlert } from '../hooks/useChatAlert'
import { useExportChat } from '../hooks/useExportChat'
import { useMultiSelect } from '../hooks/useMultiSelect'
import { useProjectsControllerFindById } from '../../../api/generated/api'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface Props {
  session: ChatSessionsControllerFind200Item | null
  onOpenSidebar: () => void
  isFocused: boolean
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-claude-surface border border-claude-border flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-claude-muted" />
      </div>
      <h2 className="text-claude-text text-lg font-semibold mb-2">Selecione um chat</h2>
      <p className="text-claude-muted text-sm max-w-xs">
        Escolha um chat na sidebar ou crie um novo para começar a conversar.
      </p>
    </div>
  )
}

function NoSessionInput() {
  return (
    <div className="p-4 border-t border-claude-border">
      <div className="flex items-center gap-3 bg-claude-surface border border-claude-border rounded-2xl px-4 py-3 opacity-40 cursor-not-allowed">
        <span className="flex-1 text-claude-muted text-sm">Selecione um chat para começar...</span>
      </div>
    </div>
  )
}

export default function ChatArea({ session, onOpenSidebar, isFocused }: Props) {
  const { data: project } = useProjectsControllerFindById(session?.projectId ?? 0, {
    query: { enabled: !!session?.projectId },
  })
  const { prompts, isLoading, sendPrompt, isSending, refetchPrompts, deletePrompt, deleteMultiple, cancelPrompt } = usePrompts(session)
  const { alertEnabled, toggleAlert, isAlarming, dismissAlarm } = useChatAlert(session?.chatName, prompts)
  const { exportAsMarkdown } = useExportChat(session?.chatName, prompts)
  const { selectMode, selectedIds, toggleSelectMode, toggleId, clearSelection } = useMultiSelect()
  const { isDragging, attachedFiles, addFiles, removeFile, clearFiles, handleDragOver, handleDragLeave, handleDrop } = useFileDrop()
  const [showSearch, setShowSearch] = useState(false)
  const [sendSignal, setSendSignal] = useState(0)
  const openSearch = useCallback(() => setShowSearch(true), [])
  useFindShortcut(isFocused && !!session, openSearch)
  const hasGit = session?.hasGit ?? false
  const { query, activeQuery, isPending, setQuery, currentMatchId, currentIndex, totalMatches, goNext, goPrev } = useChatSearch(prompts)

  // Cada prompt guarda o total acumulado de tokens da conversa até aquele ponto.
  // Aqui construímos, pra cada mensagem, o total acumulado da mensagem ANTERIOR
  // (pra MessageItem poder mostrar a diferença: quanto essa mensagem especificamente consumiu).
  const previousTokensTotals = useMemo(() => {
    const previousTotalsByIndex: (number | null)[] = []
    let lastKnownTotal: number | null = null
    for (const prompt of prompts) {
      previousTotalsByIndex.push(lastKnownTotal)
      lastKnownTotal = tokensTotal(prompt) ?? lastKnownTotal
    }
    return previousTotalsByIndex
  }, [prompts])

  const handleSend = useCallback(async (content: string, contextFiles: string[], claudeModel: string | null, waitForPromptId: number | null, useWaitResponse: boolean): Promise<void> => {
    await sendPrompt(content, contextFiles, claudeModel, waitForPromptId, useWaitResponse)
    clearFiles()
    setSendSignal(count => count + 1)
  }, [sendPrompt, clearFiles])

  const handleDeleteSelected = useCallback(async () => {
    await deleteMultiple(selectedIds)
    clearSelection()
  }, [deleteMultiple, selectedIds, clearSelection])

  // sendPrompt muda a cada render; a ref mantém handleRetry estável para não invalidar o memo das mensagens.
  const sendPromptRef = useRef(sendPrompt)
  sendPromptRef.current = sendPrompt
  const handleRetry = useCallback(async (content: string, contextFiles: string[]) => {
    await sendPromptRef.current(content, contextFiles, null, null, false)
  }, [])

  const handleCancel = useCallback(async (id: number) => {
    await cancelPrompt(id)
  }, [cancelPrompt])

  useEffect(() => { if (!showSearch) setQuery('') }, [showSearch, setQuery])

  const handleCloseSearch = () => { setShowSearch(false); setQuery('') }

  if (!session) {
    return (
      <div className="flex-1 flex flex-col bg-claude-bg min-w-0">
        <div className="px-4 py-3 border-b border-claude-border flex items-center md:hidden">
          <HamburgerButton onClick={onOpenSidebar} />
        </div>
        <EmptyState />
        <NoSessionInput />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-claude-bg min-h-0 min-w-0 relative" onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
      {isDragging && (
        <div className="absolute animate-fade-in inset-0 z-10 bg-claude-primary/10 border-2 border-dashed border-claude-primary rounded-lg pointer-events-none flex items-center justify-center">
          <p className="text-claude-primary text-sm font-medium">Solte para anexar arquivo</p>
        </div>
      )}

      <div className="px-4 py-3 border-b border-claude-border flex-shrink-0 flex flex-wrap items-center gap-2">
        <HamburgerButton onClick={onOpenSidebar} />
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="text-claude-text font-semibold text-sm truncate">{session.chatName}</h2>
          {project && <p className="text-claude-muted text-xs font-mono mt-0.5 truncate">{project.workDir}</p>}
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <ChatTokensTotal prompts={prompts} />
          <CopySessionIdButton sessionId={session.sessionId} />
          <OpenEditorButton workingDirectory={session.workingDirectory} />
          <Tooltip text="Selecionar mensagens" position="bottom" align="right">
            <button type="button" onClick={toggleSelectMode}
              className={`p-1.5 rounded-lg transition-colors ${selectMode ? 'text-claude-primary bg-claude-primary/10' : 'text-claude-muted hover:text-claude-text hover:bg-claude-border'}`}>
              {selectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            </button>
          </Tooltip>
          <Tooltip text={hasGit ? 'Git disponível neste projeto' : 'Projeto sem git — diff não disponível'} position="bottom" align="right">
            <span className={`p-1.5 rounded-lg ${hasGit ? 'text-claude-primary' : 'text-claude-muted opacity-40'}`}>
              <GitBranch className="w-4 h-4" />
            </span>
          </Tooltip>
          <Tooltip text="Exportar como Markdown" position="bottom" align="right">
            <button type="button" onClick={exportAsMarkdown} disabled={!prompts.length}
              className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border disabled:opacity-30 disabled:cursor-not-allowed">
              <Download className="w-4 h-4" />
            </button>
          </Tooltip>
          <AlertButton alertEnabled={alertEnabled} isAlarming={isAlarming} onToggle={toggleAlert} onDismiss={dismissAlarm} />
          <button type="button" onClick={() => setShowSearch(v => !v)}
            className={`p-1.5 rounded-lg transition-colors ${showSearch ? 'text-claude-primary bg-claude-primary/10' : 'text-claude-muted hover:text-claude-text hover:bg-claude-border'}`}
            title="Buscar no chat (Ctrl+F)">
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {selectMode && selectedIds.size > 0 && (
        <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-3 flex-shrink-0">
          <span className="text-red-400 text-xs flex-1">{selectedIds.size} selecionado{selectedIds.size > 1 ? 's' : ''}</span>
          <button type="button" onClick={handleDeleteSelected}
            className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />Deletar
          </button>
          <button type="button" onClick={clearSelection} className="text-xs text-claude-muted hover:text-claude-text transition-colors">Cancelar</button>
        </div>
      )}

      {showSearch && (
        <ChatSearch query={query} isPending={isPending} onQueryChange={setQuery} totalMatches={totalMatches} currentIndex={currentIndex} onNext={goNext} onPrev={goPrev} onClose={handleCloseSearch} />
      )}

      <MessageList
        chatName={session.chatName ?? ''}
        prompts={prompts}
        isLoading={isLoading}
        previousTokensTotals={previousTokensTotals}
        searchQuery={activeQuery}
        currentMatchId={currentMatchId}
        selectMode={selectMode}
        selectedIds={selectedIds}
        onUpdated={refetchPrompts}
        onDelete={deletePrompt}
        onRetry={handleRetry}
        onCancel={handleCancel}
        onToggleSelect={toggleId}
        sendSignal={sendSignal}
      />

      <ChatInput onSend={handleSend} disabled={isSending} attachedFiles={attachedFiles} onAttachFiles={addFiles} onRemoveFile={removeFile} currentChatName={session?.chatName ?? null} />
    </div>
  )
}
