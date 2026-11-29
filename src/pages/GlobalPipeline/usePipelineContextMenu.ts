import { useCallback, useRef, useState } from 'react'
import { Pencil, Plus, Sparkles, Trash2, WandSparkles } from 'lucide-react'
import { usePromptsControllerDeleteById } from '../../api/generated/api'
import type { Prompt } from '../../api/generated/models'
import { DOUBLE_CLICK_GUARD_MS, EDIT_LABEL, GENERATE_LABEL, NEW_PROMPT_LABEL } from './constants'
import type { ContextMenuAction } from './PipelineContextMenu'

interface ContextMenuState { x: number; y: number; actions: ContextMenuAction[] }

interface Options {
  onNewPrompt: () => void
  onGenerate: () => void
  onEdit: () => void
  onDeleted: () => void
}

export function usePipelineContextMenu({ onNewPrompt, onGenerate, onEdit, onDeleted }: Options) {
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [editPrompt, setEditPrompt] = useState<Prompt | null>(null)
  const lastClickTime = useRef(0)
  const { mutateAsync: deletePrompt } = usePromptsControllerDeleteById()
  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  const handleNodeClick = useCallback((prompt: Prompt) => {
    setContextMenu(null)
    const now = Date.now()
    if (now - lastClickTime.current < DOUBLE_CLICK_GUARD_MS) return
    lastClickTime.current = now
    setEditPrompt(prompt)
  }, [])

  const handleNodeContextMenu = (prompt: Prompt, x: number, y: number) => {
    const remove = async () => {
      if (prompt.id == null) return
      await deletePrompt({ id: prompt.id })
      onDeleted()
    }
    setContextMenu({ x, y, actions: [
      { label: 'Editar', icon: Pencil, onClick: () => setEditPrompt(prompt) },
      { label: 'Deletar', icon: Trash2, danger: true, onClick: () => void remove() },
    ] })
  }

  const handlePaneContextMenu = (e: React.MouseEvent | MouseEvent) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, actions: [
      { label: NEW_PROMPT_LABEL, icon: Plus, onClick: onNewPrompt },
      { label: GENERATE_LABEL, icon: Sparkles, onClick: onGenerate },
      { label: EDIT_LABEL, icon: WandSparkles, onClick: onEdit },
    ] })
  }

  return {
    contextMenu, closeContextMenu, editPrompt, closeEdit: () => setEditPrompt(null),
    handleNodeClick, handleNodeContextMenu, handlePaneContextMenu,
  }
}
