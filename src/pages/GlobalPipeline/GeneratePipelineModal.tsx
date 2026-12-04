import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { getChatSessionsControllerFindQueryKey, usePipelineControllerGenerate } from '../../api/generated/api'
import type { PipelineControllerGenerate200 } from '../../api/generated/models'
import { useLoading } from '../../contexts/LoadingContext'
import { extractErrorMessage } from '../Setup/errorMessage'
import { GENERATE_LABEL, GENERATE_MESSAGES } from './constants'
import GeneratePipelineForm from './GeneratePipelineForm'
import type { GenerateFormValues } from './GeneratePipelineForm'
import { useEscapeKey } from '../../hooks/useEscapeKey'

interface Props {
  onClose: () => void
  onCreated: () => void
}

function successMessage({ createdChats }: PipelineControllerGenerate200): string {
  if (createdChats.length === 0) return GENERATE_MESSAGES.success
  return `${GENERATE_MESSAGES.success} ${GENERATE_MESSAGES.newChats} ${createdChats.join(', ')}.`
}

export default function GeneratePipelineModal({ onClose, onCreated }: Props) {
  useEscapeKey(onClose)
  const queryClient = useQueryClient()
  const { mutateAsync: generate, isLoading } = usePipelineControllerGenerate()
  const { toastPromise } = useLoading()

  const handleSubmit = ({ goal, projectIds }: GenerateFormValues) => {
    const promise = generate({ data: { goal: goal.trim(), projectIds } }).then((result) => {
      void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
      onCreated()
      onClose()
      return result
    })
    toastPromise(promise, { pending: GENERATE_MESSAGES.pending, success: successMessage, error: extractErrorMessage })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="animate-modal-in bg-claude-surface border border-claude-border rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-claude-border">
          <h2 className="text-claude-text font-semibold text-base">{GENERATE_LABEL}</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <GeneratePipelineForm isLoading={isLoading} onSubmit={handleSubmit} onCancel={onClose} />
      </div>
    </div>
  )
}
