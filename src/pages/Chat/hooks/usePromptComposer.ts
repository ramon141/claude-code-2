import type React from 'react'
import { useRef, useState } from 'react'
import { useWaitFor } from './useWaitFor'
import { resizeTextarea } from '../utils/resizeTextarea'
import type { SlashCommand } from '../constants/slashCommands'

type SendHandler = (content: string, contextFiles: string[], claudeModel: string | null, waitForPromptId: number | null, useWaitResponse: boolean) => Promise<void>

interface Options {
  onSend: SendHandler
  disabled: boolean
  attachedFiles: string[]
  selectedModel: string
}

// Texto, envio e espera por outro prompt do campo de entrada do chat.
export function usePromptComposer({ onSend, disabled, attachedFiles, selectedModel }: Options) {
  const [value, setValue] = useState('')
  const [sending, setSending] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const wait = useWaitFor()
  const busy = disabled || sending
  const canSend = value.trim().length > 0 && !busy

  const setTextAndFocus = (text: string) => {
    setValue(text)
    textareaRef.current?.focus()
  }

  const applyCommand = (item: SlashCommand) => setTextAndFocus(`${item.command} `)

  // Acrescenta o texto ditado ao que já foi digitado, sem enviar.
  const appendText = (text: string) => {
    setValue(current => (current.trim() ? `${current.trimEnd()} ${text}` : text))
    requestAnimationFrame(() => {
      if (!textareaRef.current) return
      resizeTextarea(textareaRef.current)
      textareaRef.current.focus()
    })
  }

  const submit = async () => {
    const trimmed = value.trim()
    if (!trimmed || busy) return
    try {
      setSending(true)
      await onSend(trimmed, attachedFiles, selectedModel || null, wait.promptId, wait.useResponse)
      setValue('')
      wait.reset()
      if (textareaRef.current) textareaRef.current.style.height = 'auto'
    } finally {
      setSending(false)
    }
  }

  const change = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    resizeTextarea(e.target)
  }

  return { value, sending, busy, canSend, textareaRef, wait, setTextAndFocus, appendText, applyCommand, submit, change }
}
