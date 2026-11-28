export const CATEGORY_COLORS = [
  '#D97757',
  '#E5A23C',
  '#4CAF7A',
  '#3B9EDB',
  '#7C6CF2',
  '#D660A8',
  '#8A8F98',
] as const

export const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0]

export const UNCATEGORIZED_LABEL = 'Sem categoria'
export const CATEGORY_REQUIRED_MESSAGE = 'Categoria obrigatória'
export const CATEGORY_PLACEHOLDER = 'Selecione uma categoria'

export const CATEGORY_FILTER_ALL = 'all'
export const CATEGORY_FILTER_NONE = 'none'

export type CategoryFilter = typeof CATEGORY_FILTER_ALL | typeof CATEGORY_FILTER_NONE | number

export const CATEGORY_MESSAGES = {
  creating: 'Criando categoria...',
  created: 'Categoria criada',
  updating: 'Salvando categoria...',
  updated: 'Categoria atualizada',
  deleting: 'Removendo categoria...',
  deleted: 'Categoria removida',
} as const
