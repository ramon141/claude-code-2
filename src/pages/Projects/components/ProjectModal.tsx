import { useEffect } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { X } from 'lucide-react'
import WorkDirField from '../../../components/WorkDirField'
import type { Project } from '../../../api/generated/models'
import ProjectCategoryField from './ProjectCategoryField'
import { CATEGORY_REQUIRED_MESSAGE } from '../constants/categories'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

const schema = yup.object({
  name: yup.string().min(2, 'Mínimo 2 caracteres').required('Nome obrigatório'),
  workDir: yup.string().required('Diretório obrigatório'),
  memory: yup.string().nullable().optional(),
  categoryId: yup.number().typeError(CATEGORY_REQUIRED_MESSAGE).required(CATEGORY_REQUIRED_MESSAGE),
})

export type ProjectFormValues = {
  name: string
  workDir: string
  memory?: string | null
  categoryId: number
}

interface Props {
  project?: Project
  defaultCategoryId?: number
  onConfirm: (data: ProjectFormValues) => Promise<void>
  onClose: () => void
  isLoading: boolean
}

const inputClass =
  'w-full h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

const textareaClass =
  'w-full px-3 py-2 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all resize-none'

const LABEL_CLASS = 'block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2'

function useProjectForm(project: Project | undefined, defaultCategoryId: number | undefined) {
  const form = useForm<ProjectFormValues>({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: { categoryId: defaultCategoryId },
  })
  const { reset } = form

  useEffect(() => {
    if (project) {
      reset({ name: project.name, workDir: project.workDir, memory: project.memory ?? '', categoryId: project.categoryId ?? undefined })
    }
  }, [project, reset])

  return form
}

function ProjectFields({ form }: { form: UseFormReturn<ProjectFormValues> }) {
  const { register, control, setValue, formState: { errors } } = form
  return (
    <>
      <div>
        <label className={LABEL_CLASS}>Nome</label>
        <input type="text" placeholder="ex: meu-projeto" {...register('name')} className={inputClass} />
        {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
      </div>
      <WorkDirField
        registration={register('workDir')}
        onSelect={(folder) => setValue('workDir', folder, { shouldValidate: true, shouldDirty: true })}
        error={errors.workDir?.message}
      />
      <ProjectCategoryField control={control} selectClass={inputClass} error={errors.categoryId?.message} />
      <div>
        <label className={LABEL_CLASS}>
          Memory <span className="normal-case text-claude-muted font-normal">(opcional)</span>
        </label>
        <textarea rows={3} placeholder="Instruções adicionais para o Claude..." {...register('memory')} className={textareaClass} />
      </div>
    </>
  )
}

interface ActionsProps {
  isEditing: boolean
  isLoading: boolean
  onClose: () => void
}

function FormActions({ isEditing, isLoading, onClose }: ActionsProps) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onClose}
        className="flex-1 h-10 border border-claude-border text-claude-muted hover:text-claude-text hover:border-claude-text/30 rounded-xl text-sm font-medium transition-colors">
        Cancelar
      </button>
      <button type="submit" disabled={isLoading}
        className="flex-1 h-10 bg-claude-primary hover:bg-claude-primary-hover text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {isLoading && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        {isEditing ? 'Salvar' : 'Criar'}
      </button>
    </div>
  )
}

export default function ProjectModal({ project, defaultCategoryId, onConfirm, onClose, isLoading }: Props) {
  useEscapeKey(onClose)
  const isEditing = !!project
  const form = useProjectForm(project, defaultCategoryId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-claude-text">{isEditing ? 'Editar Projeto' : 'Novo Projeto'}</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
          <ProjectFields form={form} />
          <FormActions isEditing={isEditing} isLoading={isLoading} onClose={onClose} />
        </form>
      </div>
    </div>
  )
}
