import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { useClaudeApiKeys } from './hooks/useClaudeApiKeys'
import { useKeyModals } from './hooks/useKeyModals'
import AccountModals from './components/AccountModals'
import ClaudeApiKeysTable from './components/ClaudeApiKeysTable'
import RotationHeader from './components/RotationHeader'

function PageHeader({ onCreate }: { onCreate: () => void }) {
  const navigate = useNavigate()

  return (
    <div className="border-b border-claude-border px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => navigate('/')} className="text-claude-muted hover:text-claude-text transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-claude-text font-semibold">Contas do Claude</h1>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-claude-primary/10 hover:bg-claude-primary/20 border border-claude-primary/30 rounded-lg text-claude-primary text-sm font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        Nova Conta
      </button>
    </div>
  )
}

function ClaudeApiKeysContent() {
  const keys = useClaudeApiKeys()
  const modals = useKeyModals(keys)

  return (
    <div className="min-h-screen bg-claude-bg">
      <PageHeader onCreate={() => modals.setShowCreateModal(true)} />
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <RotationHeader />
        <div className="bg-claude-surface rounded-xl border border-claude-border overflow-hidden">
          <ClaudeApiKeysTable
            apiKeys={keys.apiKeys}
            activeApiKeyId={keys.activeApiKeyId}
            isLoading={keys.isLoading}
            onEdit={modals.setEditingKey}
            onDelete={async (id) => { await keys.deleteApiKey(id) }}
            onActivate={keys.activateApiKey}
            onToggleRotation={keys.toggleRotation}
            isDeleting={keys.isDeleting}
            isActivating={keys.isActivating}
            isTogglingRotation={keys.isTogglingRotation}
          />
        </div>
      </div>
      <AccountModals modals={modals} isCreating={keys.isCreating} isUpdating={keys.isUpdating} />
    </div>
  )
}

export default function ClaudeApiKeys() {
  return <ClaudeApiKeysContent />
}
