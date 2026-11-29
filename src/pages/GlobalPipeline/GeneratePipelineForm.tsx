import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button'
import { GENERATE_LABEL, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './constants'
import GoalField from './GoalField'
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
      <GoalField register={register} control={control} error={errors.goal} />
      <ProjectChecklistField control={control} errorMessage={errors.projectIds?.message} />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel} className={SECONDARY_BUTTON_CLASS}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" loading={isLoading} className={PRIMARY_BUTTON_CLASS}>
          {GENERATE_LABEL}
        </Button>
      </div>
    </form>
  )
}
