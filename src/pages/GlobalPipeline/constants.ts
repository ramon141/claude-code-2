export const CHAT_PLACEHOLDER = 'Selecione um chat...'
export const CHAT_REQUIRED_MESSAGE = 'Selecione o chat de destino'
export const CONTENT_REQUIRED_MESSAGE = 'Campo obrigatório'
export const SECTION_TITLE_CLASS = 'block text-xs font-semibold text-claude-muted uppercase tracking-wider'
export const LABEL_CLASS = `${SECTION_TITLE_CLASS} mb-2`
export const FIELD_CLASS =
  'w-full px-3 py-2.5 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 transition-all'

export const ALL_STATUSES = 'draft,queued,executing,rate_limited,completed,failed,cancelled'
export const ACTIVE_STATUSES = 'draft,queued,executing,rate_limited'
export const DRAFT_STATUS = 'draft'
export const REFETCH_INTERVAL = 5000
export const PROMPT_LIMIT = 300
export const DOUBLE_CLICK_GUARD_MS = 300

export const GENERATE_LABEL = 'Gerar com Claude'
export const NEW_PROMPT_LABEL = 'Novo Prompt'
export const GOAL_PLACEHOLDER = 'Descreva o que o pipeline deve fazer, de ponta a ponta...'
export const GOAL_REQUIRED_MESSAGE = 'Campo obrigatório'
export const PROJECTS_LABEL = 'Projetos que o Claude pode usar'
export const PROJECTS_REQUIRED_MESSAGE = 'Selecione ao menos um projeto'
export const NO_PROJECTS_MESSAGE = 'Nenhum projeto disponível. Crie um projeto primeiro.'
export const CREATE_PROJECT_LABEL = 'Criar projeto'
export const GENERATE_MESSAGES = {
  pending: 'O Claude está montando o pipeline...',
  success: 'Pipeline criado como rascunho. Revise e clique em Executar.',
  newChats: 'Chats criados:',
} as const
