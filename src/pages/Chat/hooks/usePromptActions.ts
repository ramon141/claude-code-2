import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  usePromptsControllerCreate,
  usePromptsControllerDeleteById,
  usePromptsControllerUpdateById,
  getChatSessionsControllerGetPromptsQueryKey,
  getChatSessionsControllerFindQueryKey,
} from '../../../api/generated/api'
import { useWorkingDirectoryRecovery } from '../../../hooks/useWorkingDirectoryRecovery'

type ProjectRef = { id?: number; workDir?: string }

// Ações de escrita sobre os prompts de um chat (enviar, apagar, cancelar).
export function usePromptActions(chatName: string, project: ProjectRef | undefined) {
  const queryClient = useQueryClient()
  const { mutateAsync: createPromptMutation, isLoading: isSending } = usePromptsControllerCreate()
  const { mutateAsync: deletePromptMutation } = usePromptsControllerDeleteById()
  const { mutateAsync: updatePromptMutation } = usePromptsControllerUpdateById()
  const { sendWithRecovery } = useWorkingDirectoryRecovery()

  const invalidatePrompts = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerGetPromptsQueryKey(chatName) })
  }, [queryClient, chatName])

  const sendPrompt = async (content: string, contextFiles: string[] = [], claudeModel: string | null = null, waitForPromptId: number | null = null, useWaitResponse = false): Promise<void> => {
    await sendWithRecovery({
      projectId: project?.id,
      workingDirectory: project?.workDir ?? '',
      send: async (workingDirectory) => {
        await createPromptMutation({ data: { content, workingDirectory, chatName, contextFiles, claudeModel, waitForPromptId, useWaitResponse } })
      },
    })
    invalidatePrompts()
    void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
  }

  const deletePrompt = useCallback(async (id: number): Promise<void> => {
    await deletePromptMutation({ id })
    invalidatePrompts()
  }, [deletePromptMutation, invalidatePrompts])

  const deleteMultiple = async (ids: ReadonlySet<number>): Promise<void> => {
    await Promise.all([...ids].map(id => deletePromptMutation({ id })))
    invalidatePrompts()
  }

  const cancelPrompt = useCallback(async (id: number): Promise<void> => {
    await updatePromptMutation({ id, data: { status: 'cancelled' } })
    invalidatePrompts()
  }, [updatePromptMutation, invalidatePrompts])

  return { sendPrompt, isSending, deletePrompt, deleteMultiple, cancelPrompt }
}
