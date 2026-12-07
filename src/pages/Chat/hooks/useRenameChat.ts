import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { toast } from 'react-toastify'
import type { AxiosError } from 'axios'
import {
  getChatSessionsControllerFindQueryKey,
  getChatSessionsControllerGetPromptsQueryKey,
  useChatRenameControllerRename,
} from '../../../api/generated/api'
import { RENAME_CHAT_ERROR, renameChatSchema, type RenameChatFormValues } from '../constants/renameChat'

type RenameError = AxiosError<{ error?: { message: string } }>

export function useRenameChat(chatName: string, onDone: () => void) {
  const queryClient = useQueryClient()
  const form = useForm<RenameChatFormValues>({ resolver: yupResolver(renameChatSchema), defaultValues: { newName: chatName } })
  const { mutateAsync, isLoading } = useChatRenameControllerRename()

  const submit = form.handleSubmit(async ({ newName }) => {
    try {
      const renamed = await mutateAsync({ chatName, data: { newName } })
      // Leva as mensagens já carregadas para o nome novo, sem piscar a conversa.
      const messages = queryClient.getQueryData(getChatSessionsControllerGetPromptsQueryKey(chatName))
      queryClient.setQueryData(getChatSessionsControllerGetPromptsQueryKey(renamed.chatName), messages)
      await queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
      onDone()
    } catch (error) {
      toast.error((error as RenameError).response?.data?.error?.message ?? RENAME_CHAT_ERROR)
    }
  })

  return { form, submit, isLoading }
}
