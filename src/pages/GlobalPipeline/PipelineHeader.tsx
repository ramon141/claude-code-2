import { useNavigate } from 'react-router-dom'
import { ArrowLeft, GitFork, Play, Plus, Sparkles } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Switch } from '../../components/ui/Switch'
import { GENERATE_LABEL, NEW_PROMPT_LABEL } from './constants'

const OUTLINE_CLASS = 'text-sm border border-claude-border text-claude-muted hover:bg-transparent hover:text-claude-text hover:border-claude-text/30'

interface Props {
  showAll: boolean
  onShowAllChange: (value: boolean) => void
  promptCount: number
  draftCount: number
  isExecuting: boolean
  onGenerate: () => void
  onNewPrompt: () => void
  onExecute: () => void
}

export default function PipelineHeader(props: Props) {
  const navigate = useNavigate()

  return (
    <div className="flex-shrink-0 px-4 py-3 border-b border-claude-border flex items-center gap-3">
      <button type="button" onClick={() => navigate('/')} className="p-1.5 text-claude-muted hover:text-claude-text transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>
      <GitFork className="w-4 h-4 text-claude-primary" />
      <h1 className="text-claude-text font-semibold text-sm">Pipeline Global</h1>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <Switch checked={props.showAll} onChange={props.onShowAllChange} label="Mostrar todos" />
        <span className="text-claude-muted text-xs">Mostrar todos</span>
      </div>
      <span className="text-claude-muted text-xs">{props.promptCount} prompts</span>
      <Button type="button" variant="ghost" className={OUTLINE_CLASS} onClick={props.onGenerate}>
        <Sparkles className="w-4 h-4 text-claude-primary" />
        {GENERATE_LABEL}
      </Button>
      <Button type="button" variant="ghost" className={OUTLINE_CLASS} onClick={props.onNewPrompt}>
        <Plus className="w-4 h-4" />
        {NEW_PROMPT_LABEL}
      </Button>
      <Button type="button" className="bg-claude-primary hover:bg-claude-primary/80 text-white text-sm" onClick={props.onExecute}
        loading={props.isExecuting} disabled={props.draftCount === 0}>
        <Play className="w-4 h-4" />
        Executar
        {props.draftCount > 0 && (
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-[10px] font-bold">
            {props.draftCount}
          </span>
        )}
      </Button>
    </div>
  )
}
