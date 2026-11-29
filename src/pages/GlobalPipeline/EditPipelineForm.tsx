import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'
import {
  EDIT_ONLY_DRAFTS_HINT, EDIT_PLACEHOLDER, EDIT_SUBMIT_LABEL, FIELD_CLASS, GOAL_MAX_LENGTH,
  GOAL_REQUIRED_MESSAGE, GOAL_TOO_LONG_MESSAGE, LABEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS,
} from './constants'

export type EditFormValues = { instruction: string }

interface Props {
  defaultInstruction: string
  isLoading: boolean
  onSubmit: (values: EditFormValues) => void
  onCancel: () => void
}

export default function EditPipelineForm({ defaultInstruction, isLoading, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<EditFormValues>({
    defaultValues: { instruction: defaultInstruction },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div>
        <label className={LABEL_CLASS}>Pedido</label>
        <textarea
          {...register('instruction', {
            validate: {
              required: (value) => value.trim() !== '' || GOAL_REQUIRED_MESSAGE,
              maxLength: (value) => value.trim().length <= GOAL_MAX_LENGTH || GOAL_TOO_LONG_MESSAGE,
            },
          })}
          placeholder={EDIT_PLACEHOLDER}
          rows={5}
          className={cn(FIELD_CLASS, 'placeholder:text-claude-muted resize-none')}
        />
        {errors.instruction && <p className="text-xs text-red-400 mt-1">{errors.instruction.message}</p>}
        <p className="text-xs text-claude-muted mt-1">{EDIT_ONLY_DRAFTS_HINT}</p>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel} className={SECONDARY_BUTTON_CLASS}>Cancelar</Button>
        <Button type="submit" size="lg" loading={isLoading} className={PRIMARY_BUTTON_CLASS}>{EDIT_SUBMIT_LABEL}</Button>
      </div>
    </form>
  )
}
