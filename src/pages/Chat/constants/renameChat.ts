import * as yup from 'yup'

const MIN_NAME_LENGTH = 2
const MAX_NAME_LENGTH = 60
const SAFE_NAME_PATTERN = /^[^/\\?#%]*$/

export const renameChatSchema = yup.object({
  newName: yup.string().trim().required('Nome obrigatório')
    .min(MIN_NAME_LENGTH, `Mínimo ${MIN_NAME_LENGTH} caracteres`)
    .max(MAX_NAME_LENGTH, `Máximo ${MAX_NAME_LENGTH} caracteres`)
    .matches(SAFE_NAME_PATTERN, 'Não use / \\ ? # %'),
})

export type RenameChatFormValues = {
  newName: string
}

export const RENAME_CHAT_TITLE = 'Renomear chat'
export const RENAME_CHAT_ERROR = 'Erro ao renomear o chat. Tente novamente.'
export const AUTO_NAME_LABEL = 'Auto'
export const AUTO_NAME_HINT = 'Nome dado automaticamente pelo Claude'
