import * as yup from 'yup'

export const newChatSchema = yup.object({
  chatName: yup.string().min(2, 'Mínimo 2 caracteres').required('Nome obrigatório'),
  projectId: yup.number().required('Projeto obrigatório').positive('Selecione um projeto'),
  sessionId: yup.string().trim().nullable().optional(),
})

export type NewChatFormValues = {
  chatName: string
  projectId: number
  sessionId?: string | null
}

export const NEW_CHAT_INPUT_CLASS =
  'w-full h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

export const SELECT_PROJECT_FIRST_ERROR = 'Selecione um projeto antes de verificar'
export const SESSION_ID_REQUIRED_ERROR = 'Session ID obrigatório'
