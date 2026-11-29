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
// Mesmo limite do schema da API.
export const GOAL_MAX_LENGTH = 100_000
export const GOAL_TOO_LONG_MESSAGE = `Máximo de ${GOAL_MAX_LENGTH.toLocaleString('pt-BR')} caracteres`
export const PROJECTS_LABEL = 'Projetos que o Claude pode usar'
export const PROJECTS_REQUIRED_MESSAGE = 'Selecione ao menos um projeto'
export const NO_PROJECTS_MESSAGE = 'Nenhum projeto disponível. Crie um projeto primeiro.'
export const CREATE_PROJECT_LABEL = 'Criar projeto'
export const GENERATE_MESSAGES = {
  pending: 'O Claude está montando o pipeline...',
  success: 'Pipeline criado como rascunho. Revise e clique em Executar.',
  newChats: 'Chats criados:',
} as const

export const EDIT_LABEL = 'Editar com Claude'
export const EDIT_PLACEHOLDER = 'O que mudar? Ex.: adicione testes depois do endpoint de autenticação'
export const EDIT_ONLY_DRAFTS_HINT = 'Só os rascunhos são alterados, e nada muda antes de você confirmar.'
export const EDIT_SUBMIT_LABEL = 'Ver mudanças'
export const EDIT_APPLY_LABEL = 'Aplicar'
export const EDIT_BACK_LABEL = 'Voltar'
export const EDIT_NO_CHANGES_MESSAGE = 'O Claude não propôs nenhuma mudança.'
export const EDIT_RESUMED_HINT = 'Usando a mesma sessão em que o pipeline foi criado.'
export const EDIT_NEW_SESSION_HINT = 'Este pipeline não tinha sessão salva: o Claude leu só os prompts atuais. As próximas edições reaproveitam esta.'
export const PLAN_EDIT_PENDING = 'O Claude está preparando a edição...'
export const APPLY_EDIT_MESSAGES = {
  pending: 'Aplicando mudanças...',
  success: 'Pipeline atualizado',
} as const
export const PRIMARY_BUTTON_CLASS = 'flex-1 bg-claude-primary hover:bg-claude-primary/80 text-white text-sm'
export const SECONDARY_BUTTON_CLASS = 'flex-1 text-sm border border-claude-border text-claude-muted hover:bg-claude-border hover:text-claude-text'
