import type { ClaudeMcpServerStatus } from '../../../api/generated/models'

export type CapabilityTab = 'skills' | 'mcp' | 'agents' | 'models'

export const CAPABILITIES_TITLE = 'Skills, MCP e agents'
export const CAPABILITIES_BUTTON_TOOLTIP = 'Ver skills, servidores MCP, agents e modelos'
export const CAPABILITIES_LOADING = 'Consultando o Claude Code…'
export const CAPABILITIES_ERROR = 'Não foi possível consultar o Claude Code para esta pasta.'
export const CAPABILITIES_REFRESH = 'Atualizar'
export const CAPABILITIES_STALE_TIME_MS = 5 * 60 * 1000
export const SLASH_PREFIX = '/'

export const CAPABILITY_TABS: { id: CapabilityTab; label: string }[] = [
  { id: 'skills', label: 'Skills e comandos' },
  { id: 'mcp', label: 'Servidores MCP' },
  { id: 'agents', label: 'Agents' },
  { id: 'models', label: 'Modelos' },
]

export const EMPTY_LABELS: Record<CapabilityTab, string> = {
  skills: 'Nenhuma skill ou comando personalizado nesta pasta.',
  mcp: 'Nenhum servidor MCP configurado.',
  agents: 'Nenhum agent disponível.',
  models: 'Nenhum modelo disponível.',
}

export const MCP_STATUS_LABELS: Record<ClaudeMcpServerStatus, string> = {
  connected: 'Conectado',
  failed: 'Falhou',
  'needs-auth': 'Requer autenticação',
  pending: 'Conectando…',
  disabled: 'Desativado',
}

export const MCP_STATUS_CLASSES: Record<ClaudeMcpServerStatus, string> = {
  connected: 'text-emerald-400 bg-emerald-400/10',
  failed: 'text-red-400 bg-red-400/10',
  'needs-auth': 'text-amber-400 bg-amber-400/10',
  pending: 'text-claude-muted bg-claude-border/40',
  disabled: 'text-claude-muted bg-claude-border/40',
}
