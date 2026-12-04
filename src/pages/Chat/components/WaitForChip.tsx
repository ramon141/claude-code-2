import { Link, X } from 'lucide-react'

interface Props {
  promptId: number
  chatName: string | null
  useWaitResponse: boolean
  onClear: () => void
  onUseResponseChange: (value: boolean) => void
}

export default function WaitForChip({ promptId, chatName, useWaitResponse, onClear, onUseResponseChange }: Props) {
  return (
    <div className="flex items-center gap-1.5 mb-2">
      <div className="inline-flex items-center gap-1.5 bg-claude-primary/10 border border-claude-primary/30 rounded-lg px-2 py-1 text-xs text-claude-primary">
        <Link className="w-3 h-3" />
        Aguardando prompt #{promptId}
        {chatName && <span className="text-claude-primary/70">({chatName})</span>}
        <button type="button" onClick={onClear} className="ml-0.5 hover:text-white transition-colors">
          <X className="w-3 h-3" />
        </button>
      </div>
      <label className="inline-flex items-center gap-1.5 text-xs text-claude-muted cursor-pointer select-none">
        <input type="checkbox" checked={useWaitResponse} onChange={e => onUseResponseChange(e.target.checked)} className="w-3.5 h-3.5 accent-claude-primary" />
        Usar resposta
      </label>
    </div>
  )
}
