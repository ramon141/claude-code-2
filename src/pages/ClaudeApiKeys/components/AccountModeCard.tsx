import type { LucideIcon } from 'lucide-react'
import { Switch } from '../../../components/ui/Switch'

interface Props {
  icon: LucideIcon
  title: string
  description: string
  checked: boolean
  disabled: boolean
  onChange: (enabled: boolean) => void
}

export default function AccountModeCard({ icon: Icon, title, description, checked, disabled, onChange }: Props) {
  return (
    <div className="flex items-center justify-between gap-4 bg-claude-surface rounded-xl border border-claude-border px-4 py-3">
      <div className="flex items-start gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-claude-primary/10 border border-claude-primary/20 flex items-center justify-center flex-shrink-0">
          <Icon className="w-3.5 h-3.5 text-claude-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-claude-text">{title}</p>
          <p className="text-xs text-claude-muted">{description}</p>
        </div>
      </div>
      <Switch checked={checked} disabled={disabled} onChange={onChange} label={title} />
    </div>
  )
}
