import { useState, useCallback } from 'react'
import { extractDroppedPaths } from '../../../lib/dropPaths'

export function useFileDrop() {
  const [isDragging, setIsDragging] = useState(false)
  const [attachedFiles, setAttachedFiles] = useState<string[]>([])

  const addFiles = useCallback((paths: string[]) => {
    setAttachedFiles((prev) => [...new Set([...prev, ...paths])])
  }, [])

  const removeFile = useCallback((path: string) => {
    setAttachedFiles((prev) => prev.filter((p) => p !== path))
  }, [])

  const clearFiles = useCallback(() => {
    setAttachedFiles([])
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const next = e.relatedTarget
    if (next instanceof Node && e.currentTarget.contains(next)) return
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const paths = extractDroppedPaths(e.dataTransfer)
    if (paths.length > 0) addFiles(paths)
  }, [addFiles])

  return {
    isDragging,
    attachedFiles,
    addFiles,
    removeFile,
    clearFiles,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  }
}
