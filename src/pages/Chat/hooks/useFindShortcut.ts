import { useEffect } from 'react'

const FIND_KEY = 'f'

// Ctrl/Cmd+F abre a busca dentro do chat do painel em foco (substitui o find do navegador).
export function useFindShortcut(isActive: boolean, onFind: () => void): void {
  useEffect(() => {
    if (!isActive) return
    const handle = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      if (e.key.toLowerCase() !== FIND_KEY) return
      e.preventDefault()
      onFind()
    }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [isActive, onFind])
}
