import { Play } from 'lucide-react'
import { Button } from '../../components/ui/Button'

interface Props {
  draftCount: number
  isExecuting: boolean
  onExecute: () => void
}

export default function ExecuteButton({ draftCount, isExecuting, onExecute }: Props) {
  return (
    <Button type="button" className="bg-claude-primary hover:bg-claude-primary/80 text-white text-sm" onClick={onExecute}
      loading={isExecuting} disabled={draftCount === 0}>
      <Play className="w-4 h-4" />
      Executar
      {draftCount > 0 && (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-[10px] font-bold">
          {draftCount}
        </span>
      )}
    </Button>
  )
}
