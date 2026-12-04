import { CheckCircle, XCircle, Loader2, Clock, Ban, Gauge } from 'lucide-react'

type KnownStatus = 'draft' | 'queued' | 'executing' | 'completed' | 'failed' | 'cancelled' | 'rate_limited'

interface StatusConfig {
  icon: React.ReactNode
  label: string
  className: string
}

const STATUS_CONFIG: Record<KnownStatus, StatusConfig> = {
  draft: { icon: <Clock className="w-3.5 h-3.5" />, label: 'Rascunho', className: 'bg-claude-border/50 text-claude-muted border border-dashed border-claude-border' },
  queued: { icon: <Clock className="w-3.5 h-3.5" />, label: 'Na fila', className: 'bg-claude-border text-claude-muted' },
  executing: { icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />, label: 'Executando', className: 'bg-claude-primary/20 text-claude-primary' },
  completed: { icon: <CheckCircle className="w-3.5 h-3.5" />, label: 'Concluído', className: 'bg-green-500/20 text-green-400' },
  failed: { icon: <XCircle className="w-3.5 h-3.5" />, label: 'Falhou', className: 'bg-red-500/20 text-red-400' },
  cancelled: { icon: <Ban className="w-3.5 h-3.5" />, label: 'Cancelado', className: 'bg-claude-border text-claude-muted' },
  rate_limited: { icon: <Gauge className="w-3.5 h-3.5" />, label: 'Rate limit', className: 'bg-yellow-500/20 text-yellow-400' },
}

const KNOWN_STATUSES = new Set<string>(['draft', 'queued', 'executing', 'completed', 'failed', 'cancelled', 'rate_limited'])
const EDITABLE_STATUSES = new Set(['queued', 'rate_limited'])
const DELETABLE_STATUSES = new Set(['completed', 'failed', 'cancelled', 'rate_limited'])
const RETRYABLE_STATUSES = new Set(['failed', 'cancelled'])
const CANCELLABLE_STATUSES = new Set(['queued', 'executing'])

export function isKnownStatus(s: string): s is KnownStatus { return KNOWN_STATUSES.has(s) }
export function isEditable(status?: string): boolean { return !!status && EDITABLE_STATUSES.has(status) }
export function isDeletable(status?: string): boolean { return !!status && DELETABLE_STATUSES.has(status) }
export function isRetryable(status?: string): boolean { return !!status && RETRYABLE_STATUSES.has(status) }
export function isCancellable(status?: string): boolean { return !!status && CANCELLABLE_STATUSES.has(status) }

export function StatusBadge({ status }: { status?: string }) {
  if (!status || !isKnownStatus(status)) return null
  const config = STATUS_CONFIG[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}>
      {config.icon}
      {config.label}
    </span>
  )
}

export function isActive(status?: string): boolean { return status === 'queued' || status === 'executing' }
