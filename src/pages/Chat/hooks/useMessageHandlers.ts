import { useCallback, useRef, useState } from 'react'

type SendPrompt = (content: string, contextFiles?: string[], claudeModel?: string | null, waitForPromptId?: number | null, useWaitResponse?: boolean) => Promise<void>

interface Options {
  sendPrompt: SendPrompt
  cancelPrompt: (id: number) => Promise<void>
  deleteMultiple: (ids: ReadonlySet<number>) => Promise<void>
  selectedIds: ReadonlySet<number>
  clearSelection: () => void
  clearFiles: () => void
}

// Callbacks estáveis das mensagens do chat (enviar, repetir, cancelar, apagar selecionadas).
export function useMessageHandlers({ sendPrompt, cancelPrompt, deleteMultiple, selectedIds, clearSelection, clearFiles }: Options) {
  const [sendSignal, setSendSignal] = useState(0)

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

  const handleCancel = useCallback(async (id: number) => { await cancelPrompt(id) }, [cancelPrompt])

  return { sendSignal, handleSend, handleDeleteSelected, handleRetry, handleCancel }
}
