import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'
import { FIELD_CLASS, GENERATE_LABEL, GOAL_PLACEHOLDER, GOAL_REQUIRED_MESSAGE, LABEL_CLASS } from './constants'
import ProjectChecklistField from './ProjectChecklistField'

export type GenerateFormValues = { goal: string; projectIds: number[] }

interface Props {
  isLoading: boolean
  onSubmit: (values: GenerateFormValues) => void
  onCancel: () => void
}

export default function GeneratePipelineForm({ isLoading, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<GenerateFormValues>({
    defaultValues: { goal: '', projectIds: [] },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div>
        <label className={LABEL_CLASS}>Objetivo</label>
        <textarea
          {...register('goal', { validate: (value) => value.trim() !== '' || GOAL_REQUIRED_MESSAGE })}
          placeholder={GOAL_PLACEHOLDER}
          rows={6}
          className={cn(FIELD_CLASS, 'placeholder:text-claude-muted resize-none')}
        />
        {errors.goal && <p className="text-xs text-red-400 mt-1">{errors.goal.message}</p>}
      </div>
      <ProjectChecklistField control={control} errorMessage={errors.projectIds?.message} />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel}
          className="flex-1 text-sm border border-claude-border text-claude-muted hover:bg-claude-border hover:text-claude-text">
          Cancelar
        </Button>
        <Button type="submit" size="lg" loading={isLoading} className="flex-1 bg-claude-primary hover:bg-claude-primary/80 text-white text-sm">
          {GENERATE_LABEL}
        </Button>
      </div>
    </form>
  )
}
