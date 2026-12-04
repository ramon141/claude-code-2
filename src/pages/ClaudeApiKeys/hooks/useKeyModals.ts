import { useState } from 'react'
import type { useClaudeApiKeys } from './useClaudeApiKeys'
import type { ClaudeCodeApiKey } from '../../../api/generated/models'

// Estado dos modais de criar/editar conta, compartilhado pela página e pela aba de Configurações.
export function useKeyModals(keys: ReturnType<typeof useClaudeApiKeys>) {
  const [editingKey, setEditingKey] = useState<ClaudeCodeApiKey | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const handleCreate = async (data: { name: string; keyValue: string }) => {
    await keys.createApiKey({ name: data.name, keyValue: data.keyValue })
    setShowCreateModal(false)
  }

  const handleUpdate = async (data: { name: string }) => {
    if (!editingKey?.id) return
    await keys.updateApiKey(editingKey.id, { name: data.name })
    setEditingKey(null)
  }

  return { editingKey, setEditingKey, showCreateModal, setShowCreateModal, handleCreate, handleUpdate }
}
