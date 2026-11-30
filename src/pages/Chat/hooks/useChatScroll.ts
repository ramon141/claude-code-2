import { useLayoutEffect, useRef } from 'react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

const INSTANT_SCROLL: ScrollBehavior = 'auto'
const ANIMATED_SCROLL: ScrollBehavior = 'smooth'

// Ao abrir um chat vai direto para o final; só anima as mensagens que chegam depois.
export function useChatScroll(chatName: string | undefined, prompts: ChatSessionsControllerGetPrompts200Item[]) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const openedChatRef = useRef<string | null>(null)

  // useLayoutEffect posiciona antes da pintura, sem mostrar o topo do chat
  useLayoutEffect(() => {
    if (!chatName) {
      openedChatRef.current = null
      return
    }
    if (!prompts.length) return
    const isSameChat = openedChatRef.current === chatName
    openedChatRef.current = chatName
    bottomRef.current?.scrollIntoView({ behavior: isSameChat ? ANIMATED_SCROLL : INSTANT_SCROLL })
  }, [chatName, prompts])

  return bottomRef
}
