import { X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { useEscapeKey } from '../../../hooks/useEscapeKey'
import { useRenameChat } from '../hooks/useRenameChat'
import { NEW_CHAT_INPUT_CLASS } from '../constants/newChatForm'
import { RENAME_CHAT_TITLE } from '../constants/renameChat'

interface Props {
  chatName: string
  onClose: () => void
}

export default function RenameChatModal({ chatName, onClose }: Props) {
  useEscapeKey(onClose)
  const { form, submit, isLoading } = useRenameChat(chatName, onClose)
  const { register, formState: { errors } } = form

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-claude-text">{RENAME_CHAT_TITLE}</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Nome do chat</label>
            <input type="text" autoFocus {...register('newName')} className={NEW_CHAT_INPUT_CLASS} />
            {errors.newName && <p className="text-xs text-red-400 mt-1">{errors.newName.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="text-claude-muted hover:text-claude-text hover:bg-overlay/4">Cancelar</Button>
            <Button type="submit" loading={isLoading} className="bg-claude-primary hover:bg-claude-primary-hover">Salvar</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
