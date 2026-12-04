import React, { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { extractErrorMessage, type ApiError } from '../../../Setup/errorMessage'
import SectionCard from './SectionCard'
import { useSetupControllerConfigureAuth } from '../../../../api/generated/api'

interface AuthSectionProps {
  authConfigured: boolean
}

const CONFIGURED_DESCRIPTION = 'Senha definida. Digite uma nova para alterar, ou deixe em branco e salve para remover.'
const EMPTY_DESCRIPTION = 'Sem senha, o acesso externo (ngrok) fica aberto. Defina uma senha para proteger.'

function useSavePassword() {
  const [password, setPassword] = useState('')
  const [saved, setSaved] = useState(false)
  const [apiError, setApiError] = useState('')
  const { mutateAsync, isPending } = useSetupControllerConfigureAuth()

  const save = async () => {
    setApiError('')
    setSaved(false)
    try {
      await mutateAsync({ data: { token: password } })
      setPassword('')
      setSaved(true)
    } catch (error) {
      setApiError(extractErrorMessage(error as ApiError))
    }
  }

  return { password, setPassword, saved, apiError, isPending, save }
}

const AuthSection: React.FC<AuthSectionProps> = ({ authConfigured }) => {
  const { password, setPassword, saved, apiError, isPending, save } = useSavePassword()

  return (
    <SectionCard
      title="Senha de acesso externo"
      description={authConfigured ? CONFIGURED_DESCRIPTION : EMPTY_DESCRIPTION}
      icon={<ShieldCheck className="w-5 h-5" />}
    >
      <div className="flex flex-col gap-3">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={authConfigured ? '••••••••' : 'Nova senha'}
          className="w-full px-3 py-2.5 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none focus:border-claude-primary transition-colors"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void save()}
            disabled={isPending}
            className="px-4 py-2 bg-claude-primary hover:bg-claude-primary-hover disabled:opacity-50 rounded-lg text-white text-sm font-medium transition-colors"
          >
            {isPending ? 'Salvando...' : 'Salvar senha'}
          </button>
          {saved && <span className="text-emerald-400 text-sm">Senha atualizada.</span>}
        </div>
        {apiError && <p className="text-red-400 text-sm">{apiError}</p>}
      </div>
    </SectionCard>
  )
}

export default AuthSection
