import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Tooltip } from '../../../components/ui/Tooltip'
import { CAPABILITIES_BUTTON_TOOLTIP } from '../constants/capabilities'
import ClaudeCapabilitiesModal from './ClaudeCapabilitiesModal'

interface Props {
  workingDirectory: string
}

export default function CapabilitiesButton({ workingDirectory }: Props) {
  const [open, setOpen] = useState(false)
  if (!workingDirectory) return null

  return (
    <>
      <Tooltip text={CAPABILITIES_BUTTON_TOOLTIP} position="bottom" align="right">
        <button type="button" onClick={() => setOpen(true)}
          className="p-1.5 rounded-lg transition-colors text-claude-muted hover:text-claude-text hover:bg-claude-border">
          <Sparkles className="w-4 h-4" />
        </button>
      </Tooltip>
      {open && <ClaudeCapabilitiesModal workingDirectory={workingDirectory} onClose={() => setOpen(false)} />}
    </>
  )
}
