import { getWebSocketUrl } from './apiConfig'

export type WsPromptStatus = 'queued' | 'executing' | 'completed' | 'failed' | 'cancelled' | 'rate_limited'

export interface WsPromptUpdate {
  event: 'prompt:updated'
  promptId: number
  chatName: string | null
  status: WsPromptStatus
  output: string
}

export interface WsQuestionEvent {
  event: 'prompt:question' | 'prompt:question-resolved'
  promptId: number
  chatName: string | null
  questionId: string
}

export interface RealtimeHandlers {
  update?: (data: WsPromptUpdate) => void
  question?: (data: WsQuestionEvent) => void
  connected?: () => void
}

type WsMessage = WsPromptUpdate | WsQuestionEvent

const RECONNECT_DELAY_MS = 3000
const CLOSE_UNAUTHORIZED = 4001
const CLOSE_FORBIDDEN_ORIGIN = 4003

const subscribers = new Set<RealtimeHandlers>()
let socket: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

function dispatch(raw: string): void {
  const data = JSON.parse(raw) as WsMessage
  for (const handlers of subscribers) {
    if (data.event === 'prompt:updated') handlers.update?.(data)
    else handlers.question?.(data)
  }
}

function shouldReconnect(code: number): boolean {
  return subscribers.size > 0 && code !== CLOSE_UNAUTHORIZED && code !== CLOSE_FORBIDDEN_ORIGIN
}

function connect(): void {
  const ws = new WebSocket(getWebSocketUrl())
  socket = ws
  ws.onopen = () => subscribers.forEach(handlers => handlers.connected?.())
  ws.onmessage = (event: MessageEvent<string>) => dispatch(event.data)
  ws.onclose = (event: CloseEvent) => {
    if (socket === ws) socket = null
    if (shouldReconnect(event.code)) reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS)
  }
}

function disconnect(): void {
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  socket?.close()
  socket = null
}

// Uma única conexão compartilhada: abre no primeiro assinante e fecha no último.
export function subscribeRealtime(handlers: RealtimeHandlers): () => void {
  subscribers.add(handlers)
  if (!socket && !reconnectTimer) connect()
  return () => {
    subscribers.delete(handlers)
    if (subscribers.size === 0) disconnect()
  }
}
