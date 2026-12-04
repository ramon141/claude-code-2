import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { VirtuosoHandle } from 'react-virtuoso'

const LAST_INDEX = 'LAST'
const READY_FALLBACK_MS = 2000
const STABLE_FRAMES_REQUIRED = 6
const AT_BOTTOM_TOLERANCE_PX = 2

type ListRef = RefObject<VirtuosoHandle>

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

// O Virtuoso renderiza e posiciona no fim depois da montagem, mas as alturas reais das mensagens
// (markdown) só são medidas depois; por isso reforça o scroll ao fim até a altura estabilizar.
// O skeleton cobre todo esse intervalo. Devolve se a lista do chat atual já está pronta.
export function useListReady(chatName: string, hasList: boolean, listRef: ListRef, wrapperRef: RefObject<HTMLDivElement>): boolean {
  const [readyChat, setReadyChat] = useState<string | null>(null)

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
      if (metrics?.hasItems && !metrics.atBottom) listRef.current?.scrollToIndex({ index: LAST_INDEX, align: 'end' })
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    const fallback = setTimeout(() => setReadyChat(chatName), READY_FALLBACK_MS)
    return () => { cancelAnimationFrame(frame); clearTimeout(fallback) }
  }, [chatName, hasList, listRef, wrapperRef])

  return readyChat === chatName
}

// Ao enviar um prompt, vai ao fim mesmo que o usuário tenha rolado para cima.
// A mensagem só entra na lista depois do refetch, então fica pendente até o último item mudar.
export function useScrollOnSend(listRef: ListRef, lastPromptId: number | undefined, sendSignal: number): void {
  const pendingRef = useRef(false)
  const handledSignalRef = useRef(sendSignal)
  const scrollToEnd = useCallback(() => {
    listRef.current?.scrollToIndex({ index: LAST_INDEX, align: 'end', behavior: 'smooth' })
  }, [listRef])

  useEffect(() => {
    if (handledSignalRef.current === sendSignal) return
    handledSignalRef.current = sendSignal
    pendingRef.current = true
    scrollToEnd()
  }, [sendSignal, scrollToEnd])

  useEffect(() => {
    if (!pendingRef.current) return
    pendingRef.current = false
    scrollToEnd()
  }, [lastPromptId, scrollToEnd])
}

// Só navega quando o resultado atual da busca muda, não a cada atualização da lista.
export function useScrollToMatch(listRef: ListRef, matchIndex: number, currentMatchId: number | null): void {
  const indexRef = useRef(matchIndex)
  indexRef.current = matchIndex
  useEffect(() => {
    if (currentMatchId === null || indexRef.current < 0) return
    listRef.current?.scrollToIndex({ index: indexRef.current, align: 'center', behavior: 'smooth' })
  }, [currentMatchId, listRef])
}
