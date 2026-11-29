import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  getClaudeCodeApiKeysControllerGetFailoverQueryKey,
  getClaudeCodeApiKeysControllerGetRotationQueryKey,
  useClaudeCodeApiKeysControllerGetFailover,
  useClaudeCodeApiKeysControllerGetRotation,
  useClaudeCodeApiKeysControllerSetFailover,
  useClaudeCodeApiKeysControllerSetRotation,
} from '../../../api/generated/api'

const ERROR_MESSAGE = 'Erro ao atualizar a troca de contas.'

export function useAccountModes() {
  const queryClient = useQueryClient()
  const rotation = useClaudeCodeApiKeysControllerGetRotation()
  const failover = useClaudeCodeApiKeysControllerGetFailover()

  // Ligar um modo desliga o outro no servidor: os dois são recarregados.
  const mutation = {
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: getClaudeCodeApiKeysControllerGetRotationQueryKey() })
      void queryClient.invalidateQueries({ queryKey: getClaudeCodeApiKeysControllerGetFailoverQueryKey() })
    },
    onError: () => toast.error(ERROR_MESSAGE),
  }
  const setRotation = useClaudeCodeApiKeysControllerSetRotation({ mutation })
  const setFailover = useClaudeCodeApiKeysControllerSetFailover({ mutation })

  return {
    isBusy: rotation.isLoading || failover.isLoading || setRotation.isLoading || setFailover.isLoading,
    isRotationEnabled: rotation.data?.enabled ?? false,
    isFailoverEnabled: failover.data?.enabled ?? false,
    setRotationEnabled: (enabled: boolean) => setRotation.mutate({ data: { enabled } }),
    setFailoverEnabled: (enabled: boolean) => setFailover.mutate({ data: { enabled } }),
  }
}
