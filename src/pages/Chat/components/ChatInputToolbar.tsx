import type { LucideIcon } from 'lucide-react'
import { Paperclip, Timer, LayoutTemplate } from 'lucide-react'
import { Dropdown, type DropdownOption } from '../../../components/ui/Dropdown'

const BASE_CLASS = 'flex-shrink-0 transition-colors disabled:opacity-30 disabled:cursor-not-allowed self-center'
const IDLE_CLASS = 'text-claude-muted hover:text-claude-text'
const ACTIVE_CLASS = 'text-claude-primary'

interface ButtonProps {
  icon: LucideIcon
  title: string
  disabled: boolean
  active?: boolean
  onClick: () => void
}

function ToolbarButton({ icon: Icon, title, disabled, active = false, onClick }: ButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title} className={`${BASE_CLASS} ${active ? ACTIVE_CLASS : IDLE_CLASS}`}>
      <Icon className="w-4 h-4" />
    </button>
  )
}

interface Props {
  disabled: boolean
  waitActive: boolean
  model: string
  modelOptions: DropdownOption<string>[]
  onAttach: () => void
  onTemplates: () => void
  onToggleWait: () => void
  onModelChange: (value: string) => void
}

export default function ChatInputToolbar({ disabled, waitActive, model, modelOptions, onAttach, onTemplates, onToggleWait, onModelChange }: Props) {
  return (
    <>
      <ToolbarButton icon={Paperclip} title="Anexar arquivo" disabled={disabled} onClick={onAttach} />
      <ToolbarButton icon={LayoutTemplate} title="Templates de prompt" disabled={disabled} onClick={onTemplates} />
      <ToolbarButton icon={Timer} title="Aguardar prompt de outro chat" disabled={disabled} active={waitActive} onClick={onToggleWait} />
      <Dropdown label="Modelo" value={model} options={modelOptions} onChange={onModelChange} disabled={disabled} className="flex-shrink-0 self-center" />
    </>
  )
}
