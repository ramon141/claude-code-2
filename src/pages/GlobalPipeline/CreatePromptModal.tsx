import { X } from 'lucide-react'
import { usePromptsControllerCreate } from '../../api/generated/api'
import type { PromptsControllerCreateBodyStatus } from '../../api/generated/models'
import PromptForm from './PromptForm'
import type { PromptFormValues } from './PromptForm'
import { useFocusedSessions } from '../Chat/hooks/useFocusedSessions'
import { useWorkingDirectoryRecovery } from '../../hooks/useWorkingDirectoryRecovery'
import { useEscapeKey } from '../../hooks/useEscapeKey'

const DRAFT_STATUS = 'draft' as PromptsControllerCreateBodyStatus

interface Props {
  onClose: () => void
  onCreated: () => void
}

export default function CreatePromptModal({ onClose, onCreated }: Props) {
  useEscapeKey(onClose)
  const { sessions } = useFocusedSessions()
  const { mutateAsync: createPrompt, isLoading } = usePromptsControllerCreate()

  const { sendWithRecovery } = useWorkingDirectoryRecovery()

  const onSubmit = async ({ chatName, content }: PromptFormValues) => {
    const session = sessions.find((s) => s.chatName === chatName)
    if (!session?.workingDirectory) return
    await sendWithRecovery({
      projectId: session.projectId,
      workingDirectory: session.workingDirectory,
      send: async (workingDirectory) => {
        await createPrompt({ data: { content: content.trim(), workingDirectory, chatName, status: DRAFT_STATUS } })
      },
    })
    onCreated()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="animate-modal-in bg-claude-surface border border-claude-border rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-claude-border">
          <h2 className="text-claude-text font-semibold text-base">Novo Prompt</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <PromptForm sessions={sessions} isLoading={isLoading} onSubmit={onSubmit} onCancel={onClose} />
      </div>
    </div>
  )
}
