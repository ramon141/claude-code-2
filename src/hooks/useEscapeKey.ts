import { useEffect, useRef } from 'react'

const ESCAPE_KEY = 'Escape'

type EscapeHandler = () => void

// Pilha de modais abertos: o Escape fecha só o de cima (ex.: FolderModal aberto sobre ProjectModal).
const handlerStack: Array<{ current: EscapeHandler }> = []
let listening = false

function onKeyDown(event: KeyboardEvent): void {
  if (event.key !== ESCAPE_KEY || event.defaultPrevented) return
  const top = handlerStack[handlerStack.length - 1]
  if (!top) return
  event.preventDefault()
  top.current()
}

function register(entry: { current: EscapeHandler }): () => void {
  handlerStack.push(entry)
  if (!listening) {
    window.addEventListener('keydown', onKeyDown)
    listening = true
  }
  return () => {
    handlerStack.splice(handlerStack.indexOf(entry), 1)
    if (handlerStack.length === 0) {
      window.removeEventListener('keydown', onKeyDown)
      listening = false
    }
  }
}

// Fecha o modal (ou painel) ao pressionar Escape enquanto ele estiver montado.
export function useEscapeKey(onEscape: EscapeHandler): void {
  const handlerRef = useRef(onEscape)
  handlerRef.current = onEscape
  useEffect(() => register(handlerRef), [])
}
