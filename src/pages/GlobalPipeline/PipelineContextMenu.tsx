import { useEffect, useRef } from 'react'
import type { LucideIcon } from 'lucide-react'
import { useEscapeKey } from '../../hooks/useEscapeKey'

export interface ContextMenuAction {
  label: string
  icon: LucideIcon
  onClick: () => void
  danger?: boolean
}

interface Props {
  x: number
  y: number
  actions: ContextMenuAction[]
  onClose: () => void
}

function useCloseOnOutsideClick(ref: React.RefObject<HTMLDivElement>, onClose: () => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onClose])
}

const ITEM_BASE_CLASS = 'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left'
const ITEM_DANGER_CLASS = 'text-red-400 hover:bg-red-500/10'
const ITEM_DEFAULT_CLASS = 'text-claude-text hover:bg-claude-border'

function MenuItem({ action, onClose }: { action: ContextMenuAction; onClose: () => void }) {
  const Icon = action.icon
  return (
    <button
      type="button"
      onClick={() => { action.onClick(); onClose() }}
      className={`${ITEM_BASE_CLASS} ${action.danger ? ITEM_DANGER_CLASS : ITEM_DEFAULT_CLASS}`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {action.label}
    </button>
  )
}

export default function PipelineContextMenu({ x, y, actions, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useCloseOnOutsideClick(ref, onClose)
  useEscapeKey(onClose)

  return (
    <div
      ref={ref}
      className="fixed animate-popover-in origin-top-left z-50 bg-claude-surface border border-claude-border rounded-xl shadow-2xl py-1 min-w-[160px]"
      style={{ top: y, left: x }}
    >
      {actions.map(action => <MenuItem key={action.label} action={action} onClose={onClose} />)}
    </div>
  )
}
