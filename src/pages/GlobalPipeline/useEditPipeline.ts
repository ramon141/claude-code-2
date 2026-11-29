import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getChatSessionsControllerFindQueryKey, usePipelineEditControllerApply, usePipelineEditControllerPlan,
} from '../../api/generated/api'
import type { PipelineEditControllerPlan200 } from '../../api/generated/models'
import { useLoading } from '../../contexts/LoadingContext'
import { extractErrorMessage } from '../Setup/errorMessage'
import { APPLY_EDIT_MESSAGES, PLAN_EDIT_PENDING } from './constants'
import type { EditFormValues } from './EditPipelineForm'

export function useEditPipeline(onApplied: () => void) {
  const [instruction, setInstruction] = useState('')
  const [proposal, setProposal] = useState<PipelineEditControllerPlan200 | null>(null)
  const { mutateAsync: plan, isLoading: isPlanning } = usePipelineEditControllerPlan()
  const { mutateAsync: apply, isLoading: isApplying } = usePipelineEditControllerApply()
  const { toastPromise } = useLoading()
  const queryClient = useQueryClient()

  const requestPlan = (values: EditFormValues) => {
    setInstruction(values.instruction)
    const promise = plan({ data: { instruction: values.instruction.trim() } }).then(setProposal)
    // Sem mensagem de sucesso: o aviso fecha e a proposta aparece.
    toastPromise(promise, { pending: PLAN_EDIT_PENDING, success: () => undefined, error: extractErrorMessage })
  }

  const applyProposal = () => {
    if (!proposal) return
    const promise = apply({ data: { draftIds: proposal.draftIds, steps: proposal.steps } }).then((result) => {
      void queryClient.invalidateQueries({ queryKey: getChatSessionsControllerFindQueryKey() })
      onApplied()
      return result
    })
    toastPromise(promise, { ...APPLY_EDIT_MESSAGES, error: extractErrorMessage })
  }

  return { instruction, proposal, isPlanning, isApplying, requestPlan, applyProposal, discard: () => setProposal(null) }
}
