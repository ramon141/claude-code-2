import type React from 'react'
import { useState } from 'react'
import type { SlashCommand } from '../constants/slashCommands'
import type { useSlashCommands } from './useSlashCommands'

type KeyEvent = React.KeyboardEvent<HTMLTextAreaElement>

interface Options {
  slash: ReturnType<typeof useSlashCommands>
  onApplyCommand: (command: SlashCommand) => void
  onSubmit: () => void
}

// Teclado do campo de prompt: navegação do menu "/" e Enter para enviar.
export function usePromptKeyboard({ slash, onApplyCommand, onSubmit }: Options) {
  const [menuDismissed, setMenuDismissed] = useState(false)
  const menuOpen = slash.open && !menuDismissed

  const handleMenuKey = (e: KeyEvent): boolean => {
    if (e.key === 'ArrowDown') { e.preventDefault(); slash.moveSelection(1); return true }
    if (e.key === 'ArrowUp') { e.preventDefault(); slash.moveSelection(-1); return true }
    if (e.key === 'Escape') { e.preventDefault(); setMenuDismissed(true); return true }
    if (e.key !== 'Enter' && e.key !== 'Tab') return false
    const selected = slash.resolveSelection()
    if (!selected) return false
    e.preventDefault()
    onApplyCommand(selected)
    return true
  }

  const handleKeyDown = (e: KeyEvent) => {
    if (menuOpen && handleMenuKey(e)) return
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSubmit()
    }
  }

  return { menuOpen, handleKeyDown, reopenMenu: () => setMenuDismissed(false) }
}
