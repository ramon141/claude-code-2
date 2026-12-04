import React, { useCallback, useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getQueueStartupControllerPendingQueryKey,
  useQueueStartupControllerDecide,
  useQueueStartupControllerPending,
} from '../api/generated/api'
import { subscribeRealtime } from '../api/realtimeSocket'
import { Button } from './ui/Button'
import type { BaseComponentProps } from '../types'

const MODAL_TITLE = 'Prompts pendentes'
const MODAL_QUESTION = 'Os seguintes prompts ainda não foram finalizados e entraram em execução, você confirma essa decisão?'
const LABEL_RUN = 'Sim, roda os prompts'
const LABEL_SKIP = 'Não, não roda os prompts'
const NO_CHAT_LABEL = 'Sem sessão'

type PendingPrompt = { id?: number; chatName?: string | null; content?: string }

function PendingList({ prompts }: { prompts: PendingPrompt[] }) {
  return (
    <ul className="max-h-60 overflow-y-auto space-y-2 mb-5">
      {prompts.map((prompt) => (
        <li key={prompt.id} className="rounded-lg border border-claude-border px-3 py-2">
          <p className="text-xs text-claude-muted">{prompt.chatName ?? NO_CHAT_LABEL}</p>
          <p className="text-sm text-claude-text line-clamp-2 [overflow-wrap:anywhere]">{prompt.content}</p>
        </li>
      ))}
    </ul>
  )
}

interface DecisionProps {
  prompts: PendingPrompt[]
  isPending: boolean
  onDecide: (run: boolean) => void
}

function DecisionDialog({ prompts, isPending, onDecide }: DecisionProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" />
      <div role="dialog" aria-modal="true" className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-lg shadow-2xl">
        <h2 className="text-lg font-semibold text-claude-text mb-2">{MODAL_TITLE}</h2>
        <p className="text-sm text-claude-muted mb-4">{MODAL_QUESTION}</p>
        <PendingList prompts={prompts} />
        <div className="flex gap-3">
          <Button type="button" variant="ghost" size="lg" disabled={isPending} onClick={() => onDecide(false)}
            className="flex-1 border border-claude-border text-claude-muted hover:bg-transparent hover:text-claude-text rounded-xl">
            {LABEL_SKIP}
          </Button>
          <Button type="button" size="lg" loading={isPending} onClick={() => onDecide(true)}
            className="flex-1 bg-claude-primary hover:bg-claude-primary-hover text-white rounded-xl">
            {LABEL_RUN}
          </Button>
        </div>
      </div>
    </div>
  )
}

// A API pode reiniciar com o app aberto (hot reload, queda): ao reconectar, pergunta de novo.
function useRecheckOnReconnect(reset: () => void): void {
  const queryClient = useQueryClient()
  useEffect(() => subscribeRealtime({
    connected: () => {
      reset()
      void queryClient.invalidateQueries({ queryKey: getQueueStartupControllerPendingQueryKey() })
    },
  }), [queryClient, reset])
}

const StartupQueueGate: React.FC<BaseComponentProps> = ({ children }) => {
  const queryClient = useQueryClient()
  const [answered, setAnswered] = useState(false)
  const reopen = useCallback(() => setAnswered(false), [])
  useRecheckOnReconnect(reopen)
  const { data } = useQueueStartupControllerPending({ query: { refetchOnWindowFocus: false, staleTime: Infinity } })
  const { mutate, isPending } = useQueueStartupControllerDecide({
    mutation: {
      onSuccess: () => {
        setAnswered(true)
        void queryClient.invalidateQueries({ queryKey: getQueueStartupControllerPendingQueryKey() })
      },
    },
  })

  return (
    <>
      {children}
      {!answered && data?.awaitingDecision === true && (
        <DecisionDialog prompts={data.prompts} isPending={isPending} onDecide={(run) => mutate({ data: { run } })} />
      )}
    </>
  )
}

export default StartupQueueGate
