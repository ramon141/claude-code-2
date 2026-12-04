import { useState, useCallback } from 'react'
import { extractDroppedPaths } from '../../../lib/dropPaths'

function useAttachedFiles() {
  const [attachedFiles, setAttachedFiles] = useState<string[]>([])
  const addFiles = useCallback((paths: string[]) => setAttachedFiles(prev => [...new Set([...prev, ...paths])]), [])
  const removeFile = useCallback((path: string) => setAttachedFiles(prev => prev.filter(p => p !== path)), [])
  const clearFiles = useCallback(() => setAttachedFiles([]), [])
  return { attachedFiles, addFiles, removeFile, clearFiles }
}

function consume(e: React.DragEvent): void {
  e.preventDefault()
  e.stopPropagation()
}

function useDropZone(onDropPaths: (paths: string[]) => void) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    consume(e)
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    consume(e)
    const next = e.relatedTarget
    if (next instanceof Node && e.currentTarget.contains(next)) return
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    consume(e)
    setIsDragging(false)
    const paths = extractDroppedPaths(e.dataTransfer)
    if (paths.length > 0) onDropPaths(paths)
  }, [onDropPaths])

  return { isDragging, handleDragOver, handleDragLeave, handleDrop }
}

export function useFileDrop() {
  const files = useAttachedFiles()
  const zone = useDropZone(files.addFiles)
  return { ...files, ...zone }
}
