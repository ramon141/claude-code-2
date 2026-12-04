import ClaudeApiKeyModal from './ClaudeApiKeyModal'
import type { useKeyModals } from '../hooks/useKeyModals'

interface Props {
  modals: ReturnType<typeof useKeyModals>
  isCreating: boolean
  isUpdating: boolean
}

export default function AccountModals({ modals, isCreating, isUpdating }: Props) {
  return (
    <>
      {modals.showCreateModal && (
        <ClaudeApiKeyModal onConfirm={modals.handleCreate} onClose={() => modals.setShowCreateModal(false)} isLoading={isCreating} />
      )}
      {modals.editingKey && (
        <ClaudeApiKeyModal apiKey={modals.editingKey} onConfirm={modals.handleUpdate} onClose={() => modals.setEditingKey(null)} isLoading={isUpdating} />
      )}
    </>
  )
}
