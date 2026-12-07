import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Tooltip } from '../../../components/ui/Tooltip'

interface Props {
  label: string
  onClick: () => void
  icon?: ReactNode
}

export default function AddButton({ label, onClick, icon = <Plus className="w-4 h-4 flex-shrink-0" /> }: Props) {
  return (
    <Tooltip text={label} align="right">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={label}
        onClick={onClick}
        className="h-6 w-6 text-claude-muted hover:bg-overlay/10 hover:text-claude-text"
      >
        {icon}
      </Button>
    </Tooltip>
  )
}
