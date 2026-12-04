import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Terminal } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import Field from '../components/Field'
import { extractErrorMessage, type ApiError } from '../errorMessage'
import { useSetupControllerConfigureClaude } from '../../../api/generated/api'
import type { SetupControllerConfigureClaudeBody } from '../../../api/generated/models'

interface ClaudeStepProps {
  onNext: () => void
  onBack?: () => void
}

const DEFAULT_COMMAND = 'claude'
const DEFAULT_TIMEOUT = 3600

function useClaudeStep(onNext: () => void) {
  const form = useForm<SetupControllerConfigureClaudeBody>({
    defaultValues: { claudeCommand: DEFAULT_COMMAND, timeout: DEFAULT_TIMEOUT },
  })
  const [apiError, setApiError] = useState('')
  const { mutateAsync, isPending } = useSetupControllerConfigureClaude()

  const onSubmit = form.handleSubmit(async (data) => {
    setApiError('')
    try {
      await mutateAsync({ data: { ...data, timeout: Number(data.timeout) } })
      onNext()
    } catch (error) {
      setApiError(extractErrorMessage(error as ApiError))
    }
  })

  return { register: form.register, onSubmit, apiError, isPending }
}

function StepHeader() {
  return (
    <header className="flex items-center gap-3">
      <Terminal className="w-5 h-5 text-claude-primary" />
      <div>
        <h2 className="text-claude-text font-semibold">Claude</h2>
        <p className="text-claude-muted text-sm">Comando do CLI e tempo limite de execução.</p>
      </div>
    </header>
  )
}

const ClaudeStep: React.FC<ClaudeStepProps> = ({ onNext, onBack }) => {
  const { register, onSubmit, apiError, isPending } = useClaudeStep(onNext)

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <StepHeader />
      <Field
        label="CLAUDE_COMMAND"
        placeholder="claude"
        hint="Comando usado para invocar o Claude Code."
        registration={register('claudeCommand', { required: true })}
      />
      <Field
        label="TIMEOUT (segundos)"
        type="number"
        placeholder="3600"
        hint="Tempo máximo de cada execução."
        registration={register('timeout', { required: true, valueAsNumber: true })}
      />
      {apiError && <p className="text-red-400 text-sm">{apiError}</p>}
      <div className="flex justify-between">
        {onBack ? <Button type="button" variant="ghost" onClick={onBack}>Voltar</Button> : <span />}
        <Button type="submit" loading={isPending}>Avançar</Button>
      </div>
    </form>
  )
}

export default ClaudeStep
