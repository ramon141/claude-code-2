import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import {
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_WIDTH_STORAGE_KEY,
} from '../constants/sidebar'

const clampWidth = (value: number): number =>
  Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, value))

const loadWidth = (): number => {
  const stored = Number(localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY))
  return Number.isFinite(stored) && stored > 0 ? clampWidth(stored) : SIDEBAR_DEFAULT_WIDTH
}

const saveWidth = (value: number): void => localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(value))

// Enquanto arrasta, acompanha o mouse; ao soltar, persiste a largura.
function useDragResize(isResizing: boolean, widthRef: MutableRefObject<number>, setWidth: (value: number) => void, onEnd: () => void): void {
  useEffect(() => {
    if (!isResizing) return
    const handleMove = (e: MouseEvent) => {
      const next = clampWidth(e.clientX)
      widthRef.current = next
      setWidth(next)
    }
    const handleUp = () => {
      onEnd()
      saveWidth(widthRef.current)
    }
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [isResizing, widthRef, setWidth, onEnd])
}

export function useResizableSidebar() {
  const [width, setWidth] = useState<number>(loadWidth)
  const [isResizing, setIsResizing] = useState(false)
  const widthRef = useRef(width)
  const stopResizing = useCallback(() => setIsResizing(false), [])
  useDragResize(isResizing, widthRef, setWidth, stopResizing)

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  const resetWidth = useCallback(() => {
    widthRef.current = SIDEBAR_DEFAULT_WIDTH
    setWidth(SIDEBAR_DEFAULT_WIDTH)
    saveWidth(SIDEBAR_DEFAULT_WIDTH)
  }, [])

  return { width, isResizing, startResize, resetWidth }
}
