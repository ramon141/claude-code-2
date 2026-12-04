import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'react-toastify'
import {
  useProjectsControllerUpdateById,
  getProjectsControllerFindQueryKey,
  getProjectsControllerFindByIdQueryKey,
  getChatSessionsControllerFindQueryKey,
} from '../api/generated/api'
import type { PromptsControllerCreate422 } from '../api/generated/models'
import { useFolderModal } from '../contexts/FolderModalContext'
import { FOLDER_RECOVERY_MESSAGES, WORKING_DIRECTORY_UNAVAILABLE_CODE } from './workingDirectoryRecovery.constants'

interface RecoveryParams {
  projectId: number | undefined
  workingDirectory: string
  send: (workingDirectory: string) => Promise<void>
}

function refreshProjectQueries(queryClient: QueryClient, projectId: number): Promise<void[]> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: getProjectsControllerFindByIdQueryKey(projectId) }),
    queryClient.invalidateQueries({ queryKey: getProjectsControllerFindQueryKey() }),
    queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() }),
  ])
}

export function useWorkingDirectoryRecovery() {
  const queryClient = useQueryClient()
  const requestFolder = useFolderModal()
  const { mutateAsync: updateProject } = useProjectsControllerUpdateById()

  const changeProjectFolder = async (projectId: number, workDir: string): Promise<void> => {
    try {
      await updateProject({ id: projectId, data: { workDir } })
    } catch (error) {
      toast.error(FOLDER_RECOVERY_MESSAGES.updateFailed)
      throw error
    }
    await refreshProjectQueries(queryClient, projectId)
    toast.success(FOLDER_RECOVERY_MESSAGES.updated)
  }

  // Envia e, se a pasta não puder ser criada, abre o modal para escolher outra e tenta de novo.
  const sendWithRecovery = async ({ projectId, workingDirectory, send }: RecoveryParams): Promise<void> => {
    try {
      await send(workingDirectory)
    } catch (error) {
      if (!axios.isAxiosError<PromptsControllerCreate422>(error)) throw error
      const failure = error.response?.data.error
      if (failure?.code !== WORKING_DIRECTORY_UNAVAILABLE_CODE) throw error
      if (!projectId) {
        toast.error(failure.message)
        throw error
      }
      const selected = await requestFolder({ message: failure.message, directory: workingDirectory })
      if (!selected) throw error
      await changeProjectFolder(projectId, selected)
      await sendWithRecovery({ projectId, workingDirectory: selected, send })
    }
  }

  return { sendWithRecovery }
}
