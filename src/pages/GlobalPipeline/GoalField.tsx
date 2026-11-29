import { useWatch } from 'react-hook-form'
import type { Control, FieldError, UseFormRegister } from 'react-hook-form'
import { cn } from '../../lib/utils'
import { FIELD_CLASS, GOAL_MAX_LENGTH, GOAL_PLACEHOLDER, GOAL_REQUIRED_MESSAGE, GOAL_TOO_LONG_MESSAGE, LABEL_CLASS } from './constants'
import type { GenerateFormValues } from './GeneratePipelineForm'

interface Props {
  register: UseFormRegister<GenerateFormValues>
  control: Control<GenerateFormValues>
  error?: FieldError
}

export default function GoalField({ register, control, error }: Props) {
  const length = useWatch({ control, name: 'goal' }).trim().length

  return (
    <div>
      <label className={LABEL_CLASS}>Objetivo</label>
      <textarea
        {...register('goal', {
          validate: {
            required: (value) => value.trim() !== '' || GOAL_REQUIRED_MESSAGE,
            maxLength: (value) => value.trim().length <= GOAL_MAX_LENGTH || GOAL_TOO_LONG_MESSAGE,
          },
        })}
        placeholder={GOAL_PLACEHOLDER}
        rows={6}
        className={cn(FIELD_CLASS, 'placeholder:text-claude-muted resize-none')}
      />
      <div className="flex justify-between gap-3 mt-1 text-xs">
        <span className="text-red-400">{error?.message}</span>
        <span className={length > GOAL_MAX_LENGTH ? 'text-red-400' : 'text-claude-muted'}>
          {length.toLocaleString('pt-BR')} / {GOAL_MAX_LENGTH.toLocaleString('pt-BR')}
        </span>
      </div>
    </div>
  )
}
