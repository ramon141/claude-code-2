import { useCallback, useEffect, useRef, useState } from 'react'
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import MessageItem from './MessageItem'
import MessageListSkeleton from './MessageListSkeleton'

type Prompt = ChatSessionsControllerGetPrompts200Item

const VIEWPORT_BUFFER_PX = 600
const LAST_INDEX = 'LAST'
const READY_FALLBACK_MS = 2000
const STABLE_FRAMES_REQUIRED = 6
const AT_BOTTOM_TOLERANCE_PX = 2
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

interface ListMetrics {
  hasItems: boolean
  atBottom: boolean
  scrollHeight: number
}

function readListMetrics(wrapper: HTMLDivElement | null): ListMetrics | null {
  const scroller = wrapper?.querySelector<HTMLElement>('[data-virtuoso-scroller]')
  if (!scroller) return null
  return {
    hasItems: !!scroller.querySelector('[data-prompt-id]'),
    atBottom: scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= AT_BOTTOM_TOLERANCE_PX,
    scrollHeight: scroller.scrollHeight,
  }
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
export default function MessageList(props: Props) {
  const { chatName, prompts, isLoading, previousTokensTotals, searchQuery, currentMatchId, selectMode, selectedIds, sendSignal } = props
  const listRef = useRef<VirtuosoHandle>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [readyChat, setReadyChat] = useState<string | null>(null)
  const isReady = readyChat === chatName

  // O Virtuoso renderiza e posiciona no fim depois da montagem, mas as alturas reais das mensagens
  // (markdown) só são medidas depois; por isso reforça o scroll ao fim até a altura estabilizar.
  // O skeleton cobre todo esse intervalo.
  const hasList = !isLoading && prompts.length > 0
  useEffect(() => {
    if (!hasList) return
    let stableFrames = 0
    let previousHeight = -1
    let frame = 0
    const check = () => {
      const metrics = readListMetrics(wrapperRef.current)
      const settled = !!metrics && metrics.hasItems && metrics.atBottom && metrics.scrollHeight === previousHeight
      stableFrames = settled ? stableFrames + 1 : 0
      previousHeight = metrics?.scrollHeight ?? -1
      if (stableFrames >= STABLE_FRAMES_REQUIRED) { setReadyChat(chatName); return }
      if (metrics?.hasItems && !metrics.atBottom) {
        listRef.current?.scrollToIndex({ index: LAST_INDEX, align: 'end' })
      }
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    const fallback = setTimeout(() => setReadyChat(chatName), READY_FALLBACK_MS)
    return () => { cancelAnimationFrame(frame); clearTimeout(fallback) }
  }, [chatName, hasList])

  // Ao enviar um prompt, vai ao fim mesmo que o usuário tenha rolado para cima.
  // A mensagem só entra na lista depois do refetch, então fica pendente até o último item mudar.
  const pendingSendScrollRef = useRef(false)
  const lastPromptId = prompts[prompts.length - 1]?.id
  const scrollToEnd = useCallback(() => {
    listRef.current?.scrollToIndex({ index: LAST_INDEX, align: 'end', behavior: 'smooth' })
  }, [])

  const handledSignalRef = useRef(sendSignal)
  useEffect(() => {
    if (handledSignalRef.current === sendSignal) return
    handledSignalRef.current = sendSignal
    pendingSendScrollRef.current = true
    scrollToEnd()
  }, [sendSignal, scrollToEnd])

  useEffect(() => {
    if (!pendingSendScrollRef.current) return
    pendingSendScrollRef.current = false
    scrollToEnd()
  }, [lastPromptId, scrollToEnd])

  useEffect(() => {
    if (currentMatchId === null) return
    const index = prompts.findIndex(p => p.id === currentMatchId)
    if (index >= 0) listRef.current?.scrollToIndex({ index, align: 'center', behavior: 'smooth' })
    // só navega quando o resultado atual muda, não a cada atualização da lista
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMatchId])

  if (isLoading) return <div className="flex-1 overflow-y-auto p-4"><MessageListSkeleton /></div>
  if (prompts.length === 0) return <EmptyMessages />

  return (
    <div ref={wrapperRef} className="flex-1 min-h-0 relative">
    {!isReady && (
      <div className="absolute inset-0 z-10 overflow-hidden bg-claude-bg p-4"><MessageListSkeleton /></div>
    )}
    <Virtuoso
      key={chatName}
      ref={listRef}
      className="h-full"
      data={prompts}
      computeItemKey={(index, prompt) => prompt.id ?? index}
      initialTopMostItemIndex={LAST_ITEM_ALIGNMENT}
      followOutput={(isAtBottom) => (isAtBottom ? FOLLOW_OUTPUT_BEHAVIOR : false)}
      increaseViewportBy={VIEWPORT_BUFFER_PX}
      components={{ Header: ListEdge }}
      itemContent={(index, prompt) => (
        <div className={LIST_PADDING_CLASS}>
          <MessageItem
            prompt={prompt}
            previousTokensTotal={previousTokensTotals[index]}
            onUpdated={props.onUpdated}
            onDelete={props.onDelete}
            onRetry={props.onRetry}
            onCancel={props.onCancel}
            searchQuery={searchQuery}
            isCurrentMatch={prompt.id === currentMatchId}
            selectMode={selectMode}
            isSelected={selectedIds.has(prompt.id ?? -1)}
            onToggleSelect={props.onToggleSelect}
          />
        </div>
      )}
    />
    </div>
  )
}
