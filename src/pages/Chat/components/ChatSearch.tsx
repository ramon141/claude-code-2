import { useEffect, useRef } from 'react'
import { X, ChevronUp, ChevronDown } from 'lucide-react'

interface Props {
  query: string
  isPending: boolean
  onQueryChange: (q: string) => void
  totalMatches: number
  currentIndex: number
  onNext: () => void
  onPrev: () => void
  onClose: () => void
}

const ICON_BUTTON_CLASS = 'p-1 rounded-md text-claude-muted hover:text-claude-text hover:bg-claude-border transition-colors'

function counterLabel(query: string, isPending: boolean, totalMatches: number, currentIndex: number): string {
  if (!query.trim() || isPending) return ''
  return totalMatches === 0 ? 'Sem resultados' : `${currentIndex + 1} de ${totalMatches}`
}

function NavButtons({ disabled, onPrev, onNext, onClose }: { disabled: boolean; onPrev: () => void; onNext: () => void; onClose: () => void }) {
  return (
    <>
      <button type="button" onClick={onPrev} disabled={disabled} className={`${ICON_BUTTON_CLASS} disabled:opacity-30`} title="Anterior (Shift+Enter)">
        <ChevronUp className="w-4 h-4" />
      </button>
      <button type="button" onClick={onNext} disabled={disabled} className={`${ICON_BUTTON_CLASS} disabled:opacity-30`} title="Próximo (Enter)">
        <ChevronDown className="w-4 h-4" />
      </button>
      <button type="button" onClick={onClose} className={ICON_BUTTON_CLASS} title="Fechar (Esc)">
        <X className="w-4 h-4" />
      </button>
    </>
  )
}

export default function ChatSearch({ query, isPending, onQueryChange, totalMatches, currentIndex, onNext, onPrev, onClose }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const counterText = counterLabel(query, isPending, totalMatches, currentIndex)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'Enter') { if (e.shiftKey) onPrev(); else onNext() }
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-claude-border bg-claude-surface">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={e => onQueryChange(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Buscar no chat..."
        className="flex-1 bg-claude-bg border border-claude-border rounded-lg px-3 py-1.5 text-sm text-claude-text placeholder:text-claude-muted focus:outline-none focus:border-claude-primary"
      />
      {counterText && <span className="text-xs text-claude-muted whitespace-nowrap flex-shrink-0">{counterText}</span>}
      <NavButtons disabled={totalMatches === 0} onPrev={onPrev} onNext={onNext} onClose={onClose} />
    </div>
  )
}
