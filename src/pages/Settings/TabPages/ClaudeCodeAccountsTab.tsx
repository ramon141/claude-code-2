import { Plus, RefreshCw } from 'lucide-react'
import { useClaudeApiKeys } from '../../ClaudeApiKeys/hooks/useClaudeApiKeys'
import { useKeyModals } from '../../ClaudeApiKeys/hooks/useKeyModals'
import AccountModals from '../../ClaudeApiKeys/components/AccountModals'
import ClaudeApiKeysTable from '../../ClaudeApiKeys/components/ClaudeApiKeysTable'
import RotationHeader from '../../ClaudeApiKeys/components/RotationHeader'

interface ToolbarProps {
  isRefreshing: boolean
  onRefresh: () => void
  onCreate: () => void
}

function AccountsToolbar({ isRefreshing, onRefresh, onCreate }: ToolbarProps) {
  return (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-claude-surface hover:bg-claude-border border border-claude-border rounded-lg text-claude-muted hover:text-claude-text text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        Atualizar Limites
      </button>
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

export default function ClaudeCodeAccountsTab() {
  const keys = useClaudeApiKeys()
  const modals = useKeyModals(keys)

  return (
    <div className="space-y-4">
      <RotationHeader />
      <AccountsToolbar isRefreshing={keys.isRefreshingLimits} onRefresh={() => void keys.refreshLimits()} onCreate={() => modals.setShowCreateModal(true)} />
      <div className="bg-claude-surface rounded-xl border border-claude-border overflow-hidden">
        <ClaudeApiKeysTable
          apiKeys={keys.apiKeys}
          activeApiKeyId={keys.activeApiKeyId}
          isLoading={keys.isLoading}
          onEdit={modals.setEditingKey}
          onDelete={keys.deleteApiKey}
          onActivate={keys.activateApiKey}
          onToggleRotation={keys.toggleRotation}
          isDeleting={keys.isDeleting}
          isActivating={keys.isActivating}
          isTogglingRotation={keys.isTogglingRotation}
        />
      </div>
      <AccountModals modals={modals} isCreating={keys.isCreating} isUpdating={keys.isUpdating} />
    </div>
  )
}
