import { useState, useEffect, useRef, useCallback } from 'react'
import { useAlarmSound } from './useAlarmSound'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

const PENDING_STATUSES = new Set(['queued', 'executing'])
const STORAGE_KEY_PREFIX = 'chat-alert-'

function hasAnyPending(prompts: ChatSessionsControllerGetPrompts200Item[]): boolean {
  return prompts.some(p => PENDING_STATUSES.has(p.status ?? ''))
}

// A preferência é guardada pelo id, que não muda ao renomear; a chave por nome é a antiga.
function loadAlertEnabled(chatId: number, chatName: string | undefined): boolean {
  const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${chatId}`)
  return (stored ?? localStorage.getItem(`${STORAGE_KEY_PREFIX}${chatName}`)) === 'true'
}

export function useChatAlert(
  chatId: number | undefined,
  chatName: string | undefined,
  prompts: ChatSessionsControllerGetPrompts200Item[],
) {
  const [alertEnabled, setAlertEnabled] = useState(false)
  const { startAlarm, stopAlarm, isPlaying } = useAlarmSound()
  const prevHadPendingRef = useRef(false)

  useEffect(() => {
    prevHadPendingRef.current = false
    stopAlarm()
    if (chatId === undefined) { setAlertEnabled(false); return }
    setAlertEnabled(loadAlertEnabled(chatId, chatName))
    // Só ao trocar de chat: renomear não pode zerar o alarme em andamento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, stopAlarm])

  useEffect(() => {
    if (chatId === undefined) return
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${chatId}`, String(alertEnabled))
    if (!alertEnabled) stopAlarm()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertEnabled, stopAlarm])

  useEffect(() => {
    // Lista vazia é o carregamento (ex.: chat recém-renomeado), não o fim da fila.
    if (prompts.length === 0) return
    const nowPending = hasAnyPending(prompts)
    if (prevHadPendingRef.current && !nowPending && alertEnabled) {
      startAlarm()
    }
    prevHadPendingRef.current = nowPending
  }, [prompts, alertEnabled, startAlarm])

  const toggleAlert = useCallback(() => setAlertEnabled(v => !v), [])
  const dismissAlarm = useCallback(() => stopAlarm(), [stopAlarm])

  return { alertEnabled, toggleAlert, isAlarming: isPlaying, dismissAlarm }
}
