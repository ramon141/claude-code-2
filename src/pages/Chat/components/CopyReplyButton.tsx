import { Copy } from 'lucide-react'
import { toast } from 'react-toastify'
import { Tooltip } from '../../../components/ui/Tooltip'

interface Props {
  text: string
}

const COPY_TOOLTIP = 'Copiar resposta'
const COPY_SUCCESS = 'Resposta copiada!'
const COPY_ERROR = 'Não foi possível copiar a resposta.'

export default function CopyReplyButton({ text }: Props) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(COPY_SUCCESS)
    } catch {
      toast.error(COPY_ERROR)
    }
  }

  return (
    <Tooltip text={COPY_TOOLTIP} position="bottom" align="left">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={COPY_TOOLTIP}
        className="p-1 rounded-md text-claude-muted hover:text-claude-text hover:bg-claude-border transition-colors"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>
    </Tooltip>
  )
}
