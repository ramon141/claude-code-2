import { useCallback, useRef, useState } from 'react'
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import MessageItem from './MessageItem'
import MessageListSkeleton from './MessageListSkeleton'
import ScrollToBottomButton from './ScrollToBottomButton'
import { useListReady, useScrollOnSend, useScrollToMatch } from '../hooks/useMessageListScroll'

type Prompt = ChatSessionsControllerGetPrompts200Item

const VIEWPORT_BUFFER_PX = 600
const LIST_PADDING_CLASS = 'px-4 pb-6'
const FOLLOW_OUTPUT_BEHAVIOR = 'smooth'
const LAST_ITEM_ALIGNMENT = { index: 'LAST', align: 'end' } as const

interface Props {
  chatName: string
  prompts: Prompt[]
  isLoading: boolean
  previousTokensTotals: (number | null)[]
  searchQuery: string
  currentMatchId: number | null
  selectMode: boolean
  selectedIds: ReadonlySet<number>
  onUpdated: () => void
  onDelete: (id: number) => void
  onRetry: (content: string, contextFiles: string[]) => void
  onCancel: (id: number) => void
  onToggleSelect: (id: number) => void
  sendSignal: number
}

function MessageRow({ index, prompt, previousTokensTotals, searchQuery, currentMatchId, selectMode, selectedIds, ...handlers }: Props & { index: number; prompt: Prompt }) {
  return (
    <MessageItem
      prompt={prompt}
      previousTokensTotal={previousTokensTotals[index]}
      onUpdated={handlers.onUpdated}
      onDelete={handlers.onDelete}
      onRetry={handlers.onRetry}
      onCancel={handlers.onCancel}
      searchQuery={searchQuery}
      isCurrentMatch={prompt.id === currentMatchId}
      selectMode={selectMode}
      isSelected={selectedIds.has(prompt.id ?? -1)}
      onToggleSelect={handlers.onToggleSelect}
    />
  )
}

function ListEdge() {
  return <div className="h-4" />
}

function EmptyMessages() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-16 p-4">
      <p className="text-claude-muted text-sm">Nenhuma mensagem ainda. Envie um prompt para começar.</p>
    </div>
  )
}

// Só as mensagens visíveis existem no DOM: trocar para um chat longo custa o mesmo que um curto.
// A resposta em streaming cresce sem criar item novo; totalListHeightChanged a acompanha até o fim.
export default function MessageList(props: Props) {
  const { chatName, prompts, isLoading, currentMatchId, sendSignal } = props
  const listRef = useRef<VirtuosoHandle>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const scrollToEnd = useCallback(() => {
    listRef.current?.scrollToIndex({ ...LAST_ITEM_ALIGNMENT, behavior: FOLLOW_OUTPUT_BEHAVIOR })
  }, [])
  const isReady = useListReady(chatName, !isLoading && prompts.length > 0, listRef, wrapperRef)
  useScrollOnSend(listRef, prompts[prompts.length - 1]?.id, sendSignal)
  useScrollToMatch(listRef, prompts.findIndex(p => p.id === currentMatchId), currentMatchId)

  if (isLoading) return <div className="flex-1 overflow-y-auto p-4"><MessageListSkeleton /></div>
  if (prompts.length === 0) return <EmptyMessages />

  return (
    <div ref={wrapperRef} className="flex-1 min-h-0 relative">
      {!isReady && <div className="absolute inset-0 z-10 overflow-hidden bg-claude-bg p-4"><MessageListSkeleton /></div>}
      <Virtuoso
        key={chatName}
        ref={listRef}
        className="h-full"
        data={prompts}
        computeItemKey={(index, prompt) => prompt.id ?? index}
        initialTopMostItemIndex={LAST_ITEM_ALIGNMENT}
        followOutput={(isAtBottom) => (isAtBottom ? FOLLOW_OUTPUT_BEHAVIOR : false)}
        totalListHeightChanged={() => listRef.current?.autoscrollToBottom()}
        atBottomStateChange={setIsAtBottom}
        increaseViewportBy={VIEWPORT_BUFFER_PX}
        components={{ Header: ListEdge }}
        itemContent={(index, prompt) => <div className={LIST_PADDING_CLASS}><MessageRow index={index} prompt={prompt} {...props} /></div>}
      />
      <ScrollToBottomButton visible={isReady && !isAtBottom} onClick={scrollToEnd} />
    </div>
  )
}
