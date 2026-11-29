import { ArrowRightLeft, Repeat } from 'lucide-react'
import { useAccountModes } from '../hooks/useAccountModes'
import AccountModeCard from './AccountModeCard'

const FAILOVER_TITLE = 'Trocar só quando o limite acabar'
const FAILOVER_DESCRIPTION = 'Usa a conta ativa até o limite acabar e então ativa a próxima disponível da lista.'
const ROTATION_TITLE = 'Alternar entre contas'
const ROTATION_DESCRIPTION = 'Reveza os prompts entre as contas marcadas no rodízio, pulando as que estão em rate limit.'

export default function RotationHeader() {
  const modes = useAccountModes()

  return (
    <div className="space-y-2">
      <AccountModeCard icon={ArrowRightLeft} title={FAILOVER_TITLE} description={FAILOVER_DESCRIPTION}
        checked={modes.isFailoverEnabled} disabled={modes.isBusy} onChange={modes.setFailoverEnabled} />
      <AccountModeCard icon={Repeat} title={ROTATION_TITLE} description={ROTATION_DESCRIPTION}
        checked={modes.isRotationEnabled} disabled={modes.isBusy} onChange={modes.setRotationEnabled} />
    </div>
  )
}
