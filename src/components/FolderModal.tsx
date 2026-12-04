import { yupResolver } from '@hookform/resolvers/yup'
import { X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import WorkDirField from './WorkDirField'
import { Button } from './ui/Button'
import { useEscapeKey } from '../hooks/useEscapeKey'

const ABSOLUTE_PATH_PATTERN = /^(\/|[A-Za-z]:[\\/])/

const schema = yup.object({
  workDir: yup.string().trim().required('Diretório obrigatório').matches(ABSOLUTE_PATH_PATTERN, 'Informe um caminho absoluto'),
})

type FolderFormValues = yup.InferType<typeof schema>

interface Props {
  message: string
  directory: string
  onConfirm: (folder: string) => void
  onClose: () => void
}

export default function FolderModal({ message, directory, onConfirm, onClose }: Props) {
  useEscapeKey(onClose)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FolderFormValues>({
    resolver: yupResolver(schema),
    defaultValues: { workDir: directory },
  })

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-claude-text">Pasta do projeto</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-red-400 mb-4 [overflow-wrap:anywhere]">{message}</p>
        <form onSubmit={handleSubmit(({ workDir }) => onConfirm(workDir))} className="space-y-4">
          <WorkDirField
            registration={register('workDir')}
            onSelect={(folder) => setValue('workDir', folder, { shouldValidate: true })}
            error={errors.workDir?.message}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" size="lg" onClick={onClose}
              className="flex-1 border border-claude-border text-claude-muted hover:bg-transparent hover:text-claude-text rounded-xl">
              Cancelar
            </Button>
            <Button type="submit" size="lg" className="flex-1 bg-claude-primary hover:bg-claude-primary-hover text-white rounded-xl">
              Salvar e enviar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
