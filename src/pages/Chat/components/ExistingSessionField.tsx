import type { UseFormRegister } from 'react-hook-form'
import { CheckCircle, XCircle, Loader } from 'lucide-react'
import { NEW_CHAT_INPUT_CLASS, type NewChatFormValues } from '../constants/newChatForm'

interface Props {
  register: UseFormRegister<NewChatFormValues>
  sessionIdValue?: string | null
  isVerifying: boolean
  sessionExists: boolean | null
  sessionIdError: string
  onVerify: () => void
}

const INDICATOR_CLASS = 'absolute right-3 top-3 w-4 h-4'

function VerifyIndicator({ isVerifying, exists }: { isVerifying: boolean; exists: boolean | null }) {
  if (isVerifying) return <Loader className={`${INDICATOR_CLASS} text-claude-muted animate-spin`} />
  if (exists === true) return <CheckCircle className={`${INDICATOR_CLASS} text-emerald-400`} />
  if (exists === false) return <XCircle className={`${INDICATOR_CLASS} text-red-400`} />
  return null
}

function VerifyMessage({ isVerifying, exists }: { isVerifying: boolean; exists: boolean | null }) {
  if (isVerifying || exists === null) return null
  return exists
    ? <p className="text-xs text-emerald-400 mt-1">Sessão encontrada.</p>
    : <p className="text-xs text-red-400 mt-1">Sessão não encontrada neste projeto.</p>
}

export default function ExistingSessionField({ register, sessionIdValue, isVerifying, sessionExists, sessionIdError, onVerify }: Props) {
  const canVerify = !!sessionIdValue?.trim() && !isVerifying
  const buttonTone = canVerify ? 'bg-claude-primary hover:bg-claude-primary-hover text-white' : 'border border-claude-border text-claude-muted'

  return (
    <div>
      <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Session ID do Claude</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input type="text" placeholder="ex: 74e1c2c6-ea70-4805-8301-641845ca30c8" {...register('sessionId')} className={NEW_CHAT_INPUT_CLASS} />
          <VerifyIndicator isVerifying={isVerifying} exists={sessionExists} />
        </div>
        <button type="button" onClick={onVerify} disabled={!canVerify}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${buttonTone}`}>
          Verificar
        </button>
      </div>
      {sessionIdError && <p className="text-xs text-red-400 mt-1">{sessionIdError}</p>}
      <VerifyMessage isVerifying={isVerifying} exists={sessionExists} />
    </div>
  )
}
