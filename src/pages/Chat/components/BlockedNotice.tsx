import { AlertTriangle } from 'lucide-react'
import { BLOCKING_STATUS_LABELS } from './blockedDependency'

interface Props {
  blockerId: number
  blockerStatus: string
}

export default function BlockedNotice({ blockerId, blockerStatus }: Props) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/20 text-red-400"
      title="Reenvie o prompt que travou a fila ou remova a dependência"
    >
      <AlertTriangle className="w-3 h-3" />
      Bloqueado: #{blockerId} {BLOCKING_STATUS_LABELS.get(blockerStatus)}
    </span>
  )
}
