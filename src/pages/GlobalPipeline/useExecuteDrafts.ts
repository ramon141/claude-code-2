import { toast } from 'react-toastify'
import { usePromptsControllerExecuteDrafts } from '../../api/generated/api'

export function useExecuteDrafts(onExecuted: () => void) {
  const { mutateAsync: executeDrafts, isLoading: isExecuting } = usePromptsControllerExecuteDrafts()

  const execute = async () => {
    const result = await executeDrafts()
    const count = result.queued ?? 0
    if (count === 0) {
      toast.info('Nenhum rascunho para executar.')
    } else {
      toast.success(`${count} prompt${count > 1 ? 's' : ''} enfileirado${count > 1 ? 's' : ''}!`)
    }
    onExecuted()
  }

  return { isExecuting, execute: () => void execute() }
}
