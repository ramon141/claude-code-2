import { useCallback, useEffect, useRef, useState } from 'react'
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

export function useResizableSidebar() {
  const [width, setWidth] = useState<number>(loadWidth)
  const [isResizing, setIsResizing] = useState(false)
  const widthRef = useRef(width)

  useEffect(() => {
    if (!isResizing) return
    const handleMove = (e: MouseEvent) => {
      const next = clampWidth(e.clientX)
      widthRef.current = next
      setWidth(next)
    }
    const handleUp = () => {
      setIsResizing(false)
      localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(widthRef.current))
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
  }, [isResizing])

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  const resetWidth = useCallback(() => {
    widthRef.current = SIDEBAR_DEFAULT_WIDTH
    setWidth(SIDEBAR_DEFAULT_WIDTH)
    localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(SIDEBAR_DEFAULT_WIDTH))
  }, [])

  return { width, isResizing, startResize, resetWidth }
}
