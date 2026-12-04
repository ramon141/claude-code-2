import { X } from 'lucide-react'
import type { ChatSessionsControllerCreateBody } from '../../../api/generated/models'
import ProjectSelectField from './ProjectSelectField'
import ExistingSessionField from './ExistingSessionField'
import { useEscapeKey } from '../../../hooks/useEscapeKey'
import { useNewChatForm } from '../hooks/useNewChatForm'
import { NEW_CHAT_INPUT_CLASS } from '../constants/newChatForm'

interface Props {
  defaultProjectId?: number
  onConfirm: (data: ChatSessionsControllerCreateBody) => Promise<void>
  onClose: () => void
  isLoading: boolean
}

function ModalActions({ isLoading, onClose }: { isLoading: boolean; onClose: () => void }) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onClose}
        className="flex-1 h-10 border border-claude-border text-claude-muted hover:text-claude-text hover:border-claude-text/30 rounded-xl text-sm font-medium transition-colors">
        Cancelar
      </button>
      <button type="submit" disabled={isLoading}
        className="flex-1 h-10 bg-claude-primary hover:bg-claude-primary-hover text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {isLoading && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        Criar
      </button>
    </div>
  )
}

export default function NewChatModal({ defaultProjectId, onConfirm, onClose, isLoading }: Props) {
  useEscapeKey(onClose)
  const { form, projects, submit, useExistingSession, setUseExistingSession, sessionId, verification } = useNewChatForm(defaultProjectId, onConfirm)
  const { register, control, setValue, formState: { errors } } = form

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-claude-text">Novo Chat</h2>
          <button onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Nome do chat</label>
            <input type="text" placeholder="ex: meu-projeto" {...register('chatName')} className={NEW_CHAT_INPUT_CLASS} />
            {errors.chatName && <p className="text-xs text-red-400 mt-1">{errors.chatName.message}</p>}
          </div>
          <ProjectSelectField control={control} projects={projects} error={errors.projectId} onProjectCreated={(id) => setValue('projectId', id, { shouldValidate: true })} />
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={useExistingSession} onChange={e => setUseExistingSession(e.target.checked)} className="w-4 h-4 accent-claude-primary cursor-pointer" />
            <span className="text-sm text-claude-text">Usar chat já existente</span>
          </label>
          {useExistingSession && (
            <ExistingSessionField register={register} sessionIdValue={sessionId} isVerifying={verification.isVerifying}
              sessionExists={verification.exists} sessionIdError={verification.error} onVerify={verification.verify} />
          )}
          <ModalActions isLoading={isLoading} onClose={onClose} />
        </form>
      </div>
    </div>
  )
}
