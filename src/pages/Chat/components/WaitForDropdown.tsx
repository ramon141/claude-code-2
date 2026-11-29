import { useEffect, useRef } from 'react'
import { Link, X } from 'lucide-react'
import { useWaitablePrompts } from '../hooks/useWaitablePrompts'
import WaitForList from './WaitForList'
import WaitForFooter from './WaitForFooter'

interface Props {
  currentChatName: string | null
  selected: number | null
  useWaitResponse: boolean
  onSelect: (id: number | null, chatName: string | null) => void
  onClose: () => void
}

function DropdownHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-claude-border">
      <span className="text-claude-text text-xs font-medium flex items-center gap-1.5">
        <Link className="w-3.5 h-3.5 text-claude-primary" />
        Aguardar prompt de outro chat
      </span>
      <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export default function WaitForDropdown({ currentChatName, selected, useWaitResponse, onSelect, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const prompts = useWaitablePrompts(currentChatName)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="absolute animate-popover-in origin-bottom-left bottom-full left-0 mb-2 w-80 bg-claude-surface border border-claude-border rounded-xl shadow-xl z-20 overflow-hidden"
    >
      <DropdownHeader onClose={onClose} />

      <div className="max-h-64 overflow-y-auto">
        <WaitForList
          prompts={prompts}
          selected={selected}
          onPick={(id, chatName) => { onSelect(id, chatName); onClose() }}
        />
      </div>

      {selected != null && (
        <WaitForFooter selected={selected} useWaitResponse={useWaitResponse} onClear={() => onSelect(null, null)} />
      )}
    </div>
  )
}
