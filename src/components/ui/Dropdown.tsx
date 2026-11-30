import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

const CLOSE_KEY = 'Escape'

export interface DropdownOption<T extends string> {
  value: T
  label: string
}

interface Props<T extends string> {
  value: T
  options: DropdownOption<T>[]
  onChange: (value: T) => void
  label: string
  disabled?: boolean
  className?: string
}

function useDismiss(open: boolean, onDismiss: () => void) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onMouseDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) onDismiss()
    }
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === CLOSE_KEY) onDismiss() }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onDismiss])

  return ref
}

type MenuProps<T extends string> = Pick<Props<T>, 'value' | 'options' | 'onChange'>

function DropdownMenu<T extends string>({ value, options, onChange }: MenuProps<T>) {
  return (
    <div
      role="listbox"
      className="absolute bottom-full left-0 mb-2 min-w-full w-max max-h-64 overflow-y-auto p-1 bg-claude-surface border border-claude-border rounded-xl shadow-xl z-20 animate-popover-in origin-bottom-left"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="option"
          aria-selected={option.value === value}
          onClick={() => onChange(option.value)}
          className="w-full flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-lg text-left text-xs text-claude-text hover:bg-claude-border transition-colors"
        >
          {option.label}
          <Check className={cn('w-3.5 h-3.5 text-claude-primary', option.value !== value && 'invisible')} />
        </button>
      ))}
    </div>
  )
}

/** Seletor que abre para cima, seguindo o tema (o <select> nativo ignora o modo escuro). */
export function Dropdown<T extends string>({ value, options, onChange, label, disabled, className }: Props<T>) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  const selected = options.find((option) => option.value === value)

  const handleSelect = (next: T) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-claude-border text-xs text-claude-muted whitespace-nowrap hover:text-claude-text hover:border-claude-muted/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {selected?.label}
        <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && !disabled && <DropdownMenu value={value} options={options} onChange={handleSelect} />}
    </div>
  )
}
