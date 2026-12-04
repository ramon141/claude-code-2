import { Mic, Square, X } from 'lucide-react'
import Spinner from '../../../components/ui/Spinner'
import { Tooltip } from '../../../components/ui/Tooltip'
import { useVoiceInput } from '../hooks/useVoiceInput'

const SECONDS_PER_MINUTE = 60
const BUTTON_CLASS = 'flex-shrink-0 transition-colors disabled:opacity-30 disabled:cursor-not-allowed'
const IDLE_CLASS = `${BUTTON_CLASS} text-claude-muted hover:text-claude-text`
const RECORDING_CLASS = `${BUTTON_CLASS} flex items-center gap-1.5 text-red-500 hover:text-red-400`

function formatDuration(seconds: number): string {
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${rest}`
}

interface Props {
  disabled: boolean
  onText: (text: string) => void
}

export default function VoiceInputButton({ disabled, onText }: Props) {
  const voice = useVoiceInput(onText)

  if (voice.status === 'recording') {
    return (
      <div className="flex items-center gap-2 self-center">
        <Tooltip text="Parar e transcrever" position="top">
          <button type="button" onClick={voice.stop} className={RECORDING_CLASS}>
            <Square className="w-4 h-4 fill-current animate-pulse" />
            <span className="text-xs tabular-nums">{formatDuration(voice.seconds)}</span>
          </button>
        </Tooltip>
        <Tooltip text="Descartar gravação" position="top">
          <button type="button" onClick={voice.cancel} className={IDLE_CLASS}><X className="w-4 h-4" /></button>
        </Tooltip>
      </div>
    )
  }

  const loading = voice.transcribing || voice.status === 'starting'
  return (
    <div className="flex self-center">
      <Tooltip text={voice.transcribing ? 'Transcrevendo...' : 'Ditar por voz'} position="top">
        <button type="button" onClick={() => void voice.start()} disabled={disabled || loading} className={IDLE_CLASS}>
          {loading ? <Spinner size="sm" className="border-claude-primary border-t-transparent" /> : <Mic className="w-4 h-4" />}
        </button>
      </Tooltip>
    </div>
  )
}
