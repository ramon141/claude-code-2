import type { HTMLAttributes } from 'react'
import { GripHorizontal, SquareTerminal, X } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { Switch } from '../../../components/ui/Switch'

const TOGGLE_LABEL = 'Pseudoterminal'

interface Props {
  dragProps: HTMLAttributes<HTMLDivElement>
  isFocused: boolean
  canClose: boolean
  canUseTerminal: boolean
  isTerminalOpen: boolean
  onToggleTerminal: () => void
  onClose: () => void
}

interface TerminalToggleProps {
  isOpen: boolean
  onToggle: () => void
}

function TerminalToggle({ isOpen, onToggle }: TerminalToggleProps) {
  return (
    <div className="flex items-center gap-1 cursor-pointer text-xs text-claude-muted">
      <SquareTerminal className="w-3.5 h-3.5" />
      <span>{TOGGLE_LABEL}</span>
      <div className="flex scale-75">
        <Switch checked={isOpen} onChange={onToggle} label={TOGGLE_LABEL} />
      </div>
    </div>
  )
}

export default function PanelHeader({
  dragProps, isFocused, canClose, canUseTerminal, isTerminalOpen, onToggleTerminal, onClose,
}: Props) {
  return (
    <div
      className={cn(
        'flex items-center h-6 px-2 border-b cursor-grab active:cursor-grabbing flex-shrink-0 select-none',
        isFocused
          ? 'bg-claude-primary/15 border-claude-primary/50'
          : 'bg-claude-surface border-claude-border',
      )}
      {...dragProps}
    >
      <GripHorizontal className="w-3.5 h-3.5 text-claude-muted" />
      <div className="ml-auto flex items-center gap-1">
        {canUseTerminal && <TerminalToggle isOpen={isTerminalOpen} onToggle={onToggleTerminal} />}
        {canClose && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); onClose() }}
            className="p-0.5 rounded text-claude-muted hover:text-red-400 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  )
}
