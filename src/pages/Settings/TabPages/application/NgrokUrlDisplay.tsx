import React, { useState } from 'react'
import { Copy, ExternalLink, RefreshCw, Check } from 'lucide-react'
import { useNgrokControllerUrl } from '../../../../api/generated/api'

const COPY_FEEDBACK_MS = 1500

function useCopy(text: string) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), COPY_FEEDBACK_MS)
  }

  return { copied, copy }
}

function UrlRow({ url, onRefresh, refreshing }: { url: string; onRefresh: () => void; refreshing: boolean }) {
  const { copied, copy } = useCopy(url)

  return (
    <div className="mt-3 flex items-center gap-2 bg-claude-bg border border-claude-border rounded-lg px-3 py-2">
      <a href={url} target="_blank" rel="noreferrer" title={url} className="flex-1 min-w-0 text-claude-primary text-sm truncate hover:underline">
        {url}
      </a>
      <IconButton onClick={() => void copy()} title="Copiar">
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
      </IconButton>
      <a href={url} target="_blank" rel="noreferrer" title="Abrir" className="p-1.5 text-claude-muted hover:text-claude-text rounded-lg transition-colors">
        <ExternalLink className="w-4 h-4" />
      </a>
      <RefreshButton onClick={onRefresh} spinning={refreshing} />
    </div>
  )
}

const NgrokUrlDisplay: React.FC = () => {
  const { data, isLoading, refetch, isFetching } = useNgrokControllerUrl()
  const url = data?.url ?? ''

  if (isLoading) {
    return (
      <div className="mt-3 flex items-center gap-2 text-claude-muted text-sm">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span>Aguardando ngrok iniciar...</span>
      </div>
    )
  }

  if (!url) {
    return (
      <div className="mt-3 flex items-center gap-2">
        <p className="text-claude-muted text-sm">Túnel ainda não disponível. Aguarde e atualize.</p>
        <RefreshButton onClick={() => void refetch()} spinning={isFetching} />
      </div>
    )
  }

  return <UrlRow url={url} onRefresh={() => void refetch()} refreshing={isFetching} />
}

const IconButton: React.FC<{ onClick: () => void; title: string; children: React.ReactNode }> = ({ onClick, title, children }) => (
  <button type="button" onClick={onClick} title={title} className="p-1.5 text-claude-muted hover:text-claude-text rounded-lg transition-colors">
    {children}
  </button>
)

const RefreshButton: React.FC<{ onClick: () => void; spinning: boolean }> = ({ onClick, spinning }) => (
  <IconButton onClick={onClick} title="Atualizar">
    <RefreshCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
  </IconButton>
)

export default NgrokUrlDisplay
