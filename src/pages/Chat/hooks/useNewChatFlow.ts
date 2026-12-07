import { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import type { ChatSessionsControllerCreateBody, ChatSessionsControllerFind200Item } from '../../../api/generated/models'

const GENERIC_CREATE_ERROR = 'Erro ao criar chat. Tente novamente.'

interface Options {
  createSession: (data: ChatSessionsControllerCreateBody) => Promise<ChatSessionsControllerFind200Item>
  onCreated: (session: ChatSessionsControllerFind200Item) => void
}

// Criação de chat: pelo modal "Novo Chat" (opcionalmente com projeto) ou direto no projeto.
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
    } catch {
      toast.error(GENERIC_CREATE_ERROR)
    }
  }

  // Cliques repetidos enquanto cria não geram chats duplicados.
  const isCreatingQuick = useRef(false)
  const createQuick = async (id: number): Promise<void> => {
    if (isCreatingQuick.current) return
    isCreatingQuick.current = true
    await create({ projectId: id })
    isCreatingQuick.current = false
  }

  return { isOpen, projectId, open, close: () => setIsOpen(false), create, createQuick }
}
