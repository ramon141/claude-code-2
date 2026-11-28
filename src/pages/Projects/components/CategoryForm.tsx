import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Check } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ProjectCategory } from '../../../api/generated/models'
import { CATEGORY_COLORS, DEFAULT_CATEGORY_COLOR } from '../constants/categories'

export type CategoryFormValues = { name: string; color: string }

const schema = yup.object({
  name: yup.string().trim().required('Nome obrigatório'),
  color: yup.string().required('Cor obrigatória'),
})

const EMPTY_VALUES: CategoryFormValues = { name: '', color: DEFAULT_CATEGORY_COLOR }

const INPUT_CLASS =
  'flex-1 h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

interface Props {
  editing: ProjectCategory | null
  isLoading: boolean
  onSubmit: (data: CategoryFormValues, onSuccess: () => void) => void
  onCancelEdit: () => void
}

export default function CategoryForm({ editing, isLoading, onSubmit, onCancelEdit }: Props) {
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<CategoryFormValues>({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    reset(editing ? { name: editing.name, color: editing.color } : EMPTY_VALUES)
  }, [editing, reset])

  const submit = (data: CategoryFormValues) => {
    onSubmit(data, () => reset(EMPTY_VALUES))
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3">
      <div className="flex gap-2">
        <input type="text" placeholder="ex: Trabalho" {...register('name')} className={INPUT_CLASS} />
        <button
          type="submit"
          disabled={isLoading}
          className="h-10 px-4 bg-claude-primary hover:bg-claude-primary-hover text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {editing ? 'Salvar' : 'Adicionar'}
        </button>
        {editing && (
          <button type="button" onClick={onCancelEdit} className="h-10 px-3 text-sm text-claude-muted hover:text-claude-text transition-colors">
            Cancelar
          </button>
        )}
      </div>
      {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <div className="flex gap-2">
            {CATEGORY_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onClick={() => field.onChange(color)}
                style={{ backgroundColor: color }}
                className={cn('w-6 h-6 rounded-full flex items-center justify-center transition-transform', field.value === color && 'ring-2 ring-offset-2 ring-offset-claude-surface ring-white/60 scale-110')}
              >
                {field.value === color && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
            ))}
          </div>
        )}
      />
    </form>
  )
}
