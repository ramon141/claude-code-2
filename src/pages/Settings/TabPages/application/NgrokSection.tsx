import React from 'react'
import { Network } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Switch } from '../../../../components/ui/Switch'
import Field from '../../../Setup/components/Field'
import SectionCard from './SectionCard'
import NgrokUrlDisplay from './NgrokUrlDisplay'
import { useNgrokSettings } from './useNgrokSettings'

interface NgrokSectionProps {
  enabled: boolean
  domain: string
  authTokenConfigured: boolean
}

const NGROK_DOMAIN_PLACEHOLDER = 'ex: blessed-hedgehog.ngrok-free.app'
const SAVED_TOKEN_PLACEHOLDER = '••••••••'
const NEW_TOKEN_PLACEHOLDER = 'Cole o seu authtoken'

const NgrokSection: React.FC<NgrokSectionProps> = ({ enabled, domain, authTokenConfigured }) => {
  const { register, apiError, saved, isPending, toggle, save } = useNgrokSettings(enabled, domain)

  return (
    <SectionCard
      title="Túnel ngrok"
      description="Expõe a API publicamente para receber webhooks."
      icon={<Network className="w-5 h-5" />}
      headerAction={<Switch checked={enabled} onChange={toggle} disabled={isPending} label="Túnel ngrok" />}
    >
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field
          label="Authtoken"
          type="password"
          placeholder={authTokenConfigured ? SAVED_TOKEN_PLACEHOLDER : NEW_TOKEN_PLACEHOLDER}
          hint="Disponível em dashboard.ngrok.com/get-started/your-authtoken. Deixe em branco para manter o salvo."
          registration={register('authToken')}
        />
        <Field
          label="Domínio fixo (opcional)"
          placeholder={NGROK_DOMAIN_PLACEHOLDER}
          hint="URL reservada no ngrok. Deixe em branco para usar a URL padrão da conta."
          registration={register('domain')}
        />
        {saved && <p className="text-green-400 text-xs">Configuração salva.</p>}
        {apiError && <p className="text-red-400 text-sm">{apiError}</p>}
        {enabled && <NgrokUrlDisplay />}
        <Button type="submit" loading={isPending} className="self-end">
          Salvar
        </Button>
      </form>
    </SectionCard>
  )
}

export default NgrokSection
