import { X } from 'lucide-react'
import { EDIT_LABEL } from './constants'
import EditPipelineForm from './EditPipelineForm'
import EditPreview from './EditPreview'
import { useEditPipeline } from './useEditPipeline'
import { useEscapeKey } from '../../hooks/useEscapeKey'

interface Props {
  onClose: () => void
  onApplied: () => void
}

export default function EditPipelineModal({ onClose, onApplied }: Props) {
  useEscapeKey(onClose)
  const edit = useEditPipeline(() => {
    onApplied()
    onClose()
  })

  // Clicar fora não fecha: a proposta seria perdida.
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in z-50 flex items-center justify-center p-4">
      <div className="animate-modal-in bg-claude-surface border border-claude-border rounded-2xl w-full max-w-lg max-h-full overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-claude-border">
          <h2 className="text-claude-text font-semibold text-base">{EDIT_LABEL}</h2>
          <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        {edit.proposal
          ? <EditPreview proposal={edit.proposal} isApplying={edit.isApplying} onApply={edit.applyProposal} onBack={edit.discard} />
          : <EditPipelineForm defaultInstruction={edit.instruction} isLoading={edit.isPlanning} onSubmit={edit.requestPlan} onCancel={onClose} />}
      </div>
    </div>
  )
}
