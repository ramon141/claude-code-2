import { useForm } from 'react-hook-form'
import { X, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { usePromptsControllerUpdateById, usePromptsControllerDeleteById } from '../../api/generated/api'
import type { Prompt } from '../../api/generated/models'
import { useEscapeKey } from '../../hooks/useEscapeKey'

const inputClass =
  'w-full px-3 py-2.5 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

type FormValues = { content: string }

const REQUIRED_MESSAGE = 'Informe o conteúdo do prompt.'
const notBlank = (value: string) => value.trim().length > 0 || REQUIRED_MESSAGE

const BUTTON_CLASS = 'px-3 h-10 border border-claude-border text-claude-muted hover:text-claude-text rounded-xl text-sm transition-colors'
const SPINNER_CLASS = 'w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin'

interface Props {
  prompt: Prompt
  onClose: () => void
  onUpdated: () => void
}

function ModalHeader({ prompt, onClose }: Pick<Props, 'prompt' | 'onClose'>) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-claude-border">
      <div>
        <h2 className="text-claude-text font-semibold text-base">Prompt #{prompt.id}</h2>
        <p className="text-claude-muted text-xs mt-0.5">{prompt.chatName} · {prompt.status}</p>
      </div>
      <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
        <X className="w-5 h-5" />
      </button>
    </div>
  )
}

interface ConfirmProps {
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

function ConfirmDeleteActions({ isDeleting, onCancel, onConfirm }: ConfirmProps) {
  return (
    <>
      <span className="flex-1 text-sm text-red-400 self-center">Confirmar exclusão?</span>
      <button type="button" onClick={onCancel} className={BUTTON_CLASS}>Cancelar</button>
      <button type="button" onClick={onConfirm} disabled={isDeleting}
        className="px-4 h-10 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-xl text-sm flex items-center gap-2 transition-colors disabled:opacity-50">
        {isDeleting && <span className={`${SPINNER_CLASS} border-red-400`} />}
        Deletar
      </button>
    </>
  )
}

interface EditActionsProps {
  isSaving: boolean
  onClose: () => void
  onAskDelete: () => void
}

function EditActions({ isSaving, onClose, onAskDelete }: EditActionsProps) {
  return (
    <>
      <button type="button" onClick={onAskDelete}
        className="flex items-center gap-1.5 px-3 h-10 text-red-400 hover:bg-red-500/10 rounded-xl text-sm transition-colors">
        <Trash2 className="w-4 h-4" />
        Deletar
      </button>
      <div className="flex-1" />
      <button type="button" onClick={onClose} className={BUTTON_CLASS}>Cancelar</button>
      <button type="submit" disabled={isSaving}
        className="px-4 h-10 bg-claude-primary hover:bg-claude-primary/80 text-white font-semibold rounded-xl text-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {isSaving && <span className={`${SPINNER_CLASS} border-white`} />}
        Salvar
      </button>
    </>
  )
}

function usePromptEdit({ prompt, onClose, onUpdated }: Props) {
  const { mutateAsync: updatePrompt, isLoading: isSaving } = usePromptsControllerUpdateById()
  const { mutateAsync: deletePrompt, isLoading: isDeleting } = usePromptsControllerDeleteById()
  const form = useForm<FormValues>({ defaultValues: { content: prompt.content ?? '' } })

  const finish = () => {
    onUpdated()
    onClose()
  }

  const onSubmit = async (values: FormValues) => {
    if (prompt.id == null) return
    await updatePrompt({ id: prompt.id, data: { content: values.content.trim() } })
    finish()
  }

  const handleDelete = async () => {
    if (prompt.id == null) return
    await deletePrompt({ id: prompt.id })
    finish()
  }

  return { form, isSaving, isDeleting, onSubmit: form.handleSubmit(onSubmit), handleDelete }
}

export default function PromptEditModal(props: Props) {
  const { prompt, onClose } = props
  useEscapeKey(onClose)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const { form, isSaving, isDeleting, onSubmit, handleDelete } = usePromptEdit(props)
  const contentError = form.formState.errors.content?.message

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="animate-modal-in bg-claude-surface border border-claude-border rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <ModalHeader prompt={prompt} onClose={onClose} />
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Conteúdo</label>
            <textarea {...form.register('content', { required: REQUIRED_MESSAGE, validate: notBlank })} rows={6} className={`${inputClass} resize-none`} />
            {contentError && <p className="text-xs text-red-400 mt-1">{contentError}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            {confirmDelete
              ? <ConfirmDeleteActions isDeleting={isDeleting} onCancel={() => setConfirmDelete(false)} onConfirm={() => void handleDelete()} />
              : <EditActions isSaving={isSaving} onClose={onClose} onAskDelete={() => setConfirmDelete(true)} />}
          </div>
        </form>
      </div>
    </div>
  )
}
