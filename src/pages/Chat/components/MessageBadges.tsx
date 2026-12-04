import { Paperclip } from 'lucide-react'

function formatTokens(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}

export function TokensBadge({ inputTokens, outputTokens, previousTotal }: { inputTokens?: number | null; outputTokens?: number | null; previousTotal?: number | null }) {
  if (inputTokens == null && outputTokens == null) return null
  const total = (inputTokens ?? 0) + (outputTokens ?? 0)
  const delta = Math.max(0, total - (previousTotal ?? 0))
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-claude-border text-claude-muted" title={`Contexto acumulado: ${inputTokens ?? 0} entrada / ${outputTokens ?? 0} saída (total ${total})`}>
      {formatTokens(delta)} tok
    </span>
  )
}

export function ContextFileTag({ path }: { path: string }) {
  const name = path.split('/').pop() ?? path
  return (
    <div className="inline-flex items-center gap-1 bg-claude-bg border border-claude-border rounded-md px-2 py-0.5 text-xs text-claude-muted" title={path}>
      <Paperclip className="w-2.5 h-2.5 flex-shrink-0" />
      <span className="truncate max-w-[160px]">{name}</span>
    </div>
  )
}
