import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  useClaudeCodeApiKeysControllerFind,
  useClaudeCodeApiKeysControllerCreate,
  useClaudeCodeApiKeysControllerUpdateById,
  useClaudeCodeApiKeysControllerDeleteById,
  useClaudeCodeApiKeysControllerActivate,
  useClaudeCodeApiKeysControllerRefreshAllLimits,
  getClaudeCodeApiKeysControllerFindQueryKey,
} from '../../../api/generated/api'
import type {
  ClaudeCodeApiKeysControllerCreateBody,
  ClaudeCodeApiKeysControllerUpdateByIdBody,
} from '../../../api/generated/models'

function useMutationOptions() {
  const queryClient = useQueryClient()

  return (errorMsg: string, successMsg?: string) => ({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getClaudeCodeApiKeysControllerFindQueryKey() })
        if (successMsg) toast.success(successMsg)
      },
      onError: () => toast.error(errorMsg),
    },
  })
}

function useCrudActions() {
  const mutationOpts = useMutationOptions()
  const create = useClaudeCodeApiKeysControllerCreate(mutationOpts('Erro ao criar API Key.', 'API Key criada com sucesso!'))
  const update = useClaudeCodeApiKeysControllerUpdateById(mutationOpts('Erro ao atualizar API Key.', 'API Key atualizada com sucesso!'))
  const remove = useClaudeCodeApiKeysControllerDeleteById(mutationOpts('Erro ao remover API Key.', 'API Key removida com sucesso!'))

  return {
    createApiKey: (data: ClaudeCodeApiKeysControllerCreateBody) => create.mutateAsync({ data }),
    isCreating: create.isLoading,
    updateApiKey: (id: number, data: ClaudeCodeApiKeysControllerUpdateByIdBody) => update.mutateAsync({ id, data }),
    isUpdating: update.isLoading,
    deleteApiKey: (id: number) => remove.mutateAsync({ id }),
    isDeleting: remove.isLoading,
  }
}

function useStateActions() {
  const mutationOpts = useMutationOptions()
  const activate = useClaudeCodeApiKeysControllerActivate(mutationOpts('Erro ao ativar API Key.', 'API Key ativada com sucesso!'))
  const rotation = useClaudeCodeApiKeysControllerUpdateById(mutationOpts('Erro ao atualizar rodízio da conta.'))
  const refresh = useClaudeCodeApiKeysControllerRefreshAllLimits(mutationOpts('Erro ao atualizar limites.'))

  return {
    activateApiKey: (id: number) => activate.mutateAsync({ id }),
    isActivating: activate.isLoading,
    toggleRotation: (id: number, enabled: boolean) => rotation.mutateAsync({ id, data: { rotationEnabled: enabled } }),
    isTogglingRotation: rotation.isLoading,
    refreshLimits: () => refresh.mutateAsync(),
    isRefreshingLimits: refresh.isLoading,
  }
}

export function useClaudeApiKeys() {
  const { data: apiKeys = [], isLoading } = useClaudeCodeApiKeysControllerFind()
  const activeApiKeyId = apiKeys.find(k => k.isActive)?.id ?? null

  return { apiKeys, isLoading, activeApiKeyId, ...useCrudActions(), ...useStateActions() }
}
