import { useState } from 'react'
import { toast } from 'react-toastify'
import type { AxiosError } from 'axios'
import type { ChatSessionsControllerCreateBody, ChatSessionsControllerFind200Item } from '../../../api/generated/models'

const UNPROCESSABLE_STATUS = 422
const ALREADY_EXISTS_FRAGMENT = 'already exists'
const GENERIC_CREATE_ERROR = 'Erro ao criar chat. Tente novamente.'

type CreateError = AxiosError<{ error?: { message: string } }> | undefined

function reportCreateError(error: CreateError, chatName: string): void {
  const duplicate = error?.response?.status === UNPROCESSABLE_STATUS && error.response.data?.error?.message?.includes(ALREADY_EXISTS_FRAGMENT)
  toast.error(duplicate ? `Um chat com o nome "${chatName}" já existe. Use outro nome.` : GENERIC_CREATE_ERROR)
}

interface Options {
  createSession: (data: ChatSessionsControllerCreateBody) => Promise<ChatSessionsControllerFind200Item>
  onCreated: (session: ChatSessionsControllerFind200Item) => void
}

// Fluxo do modal "Novo Chat": abrir (opcionalmente com projeto), criar e tratar erros.
export function useNewChatFlow({ createSession, onCreated }: Options) {
  const [isOpen, setIsOpen] = useState(false)
  const [projectId, setProjectId] = useState<number | undefined>()

  const open = (id?: number) => {
    setProjectId(id)
    setIsOpen(true)
  }

  const create = async (data: ChatSessionsControllerCreateBody): Promise<void> => {
    try {
      onCreated(await createSession(data))
      setIsOpen(false)
    } catch (error) {
      reportCreateError(error as CreateError, data.chatName)
    }
  }

  return { isOpen, projectId, open, close: () => setIsOpen(false), create }
}
