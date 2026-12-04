import { useQueryClient } from '@tanstack/react-query'
import {
  getQueueQuestionsControllerListQueryKey,
  useQueueQuestionsControllerAnswer,
  useQueueQuestionsControllerList,
} from '../../../api/generated/api'
import type { ChatSessionsControllerGetPrompts200Item, PendingQuestion } from '../../../api/generated/models'

const EXECUTING_STATUS = 'executing'

export interface QuestionReply {
  skipped: boolean
  answers: Record<string, string>
}

interface UsePendingQuestionResult {
  question: PendingQuestion | null
  answer: (reply: QuestionReply) => Promise<void>
  isAnswering: boolean
}

// Pergunta (AskUserQuestion) do Claude aguardando resposta num prompt deste chat.
// Sem polling: o WebSocket invalida a lista (useQueueRealtime) a cada evento.
export function usePendingQuestion(prompts: ChatSessionsControllerGetPrompts200Item[]): UsePendingQuestionResult {
  const queryClient = useQueryClient()
  const hasExecuting = prompts.some(prompt => prompt.status === EXECUTING_STATUS)
  const { data: pending = [] } = useQueueQuestionsControllerList({
    query: { enabled: hasExecuting },
  })
  const { mutateAsync, isLoading: isAnswering } = useQueueQuestionsControllerAnswer()

  // Com a query desabilitada o React Query devolve o cache antigo: sem prompt em
  // execução (ex.: cancelado) não há pergunta a mostrar.
  const promptIds = new Set(prompts.map(prompt => String(prompt.id)))
  const question = hasExecuting ? (pending.find(item => promptIds.has(item.promptId)) ?? null) : null

  const answer = async (reply: QuestionReply): Promise<void> => {
    if (!question) return
    await mutateAsync({
      promptId: question.promptId,
      data: { questionId: question.questionId, skipped: reply.skipped, answers: reply.answers },
    })
    await queryClient.invalidateQueries({ queryKey: getQueueQuestionsControllerListQueryKey() })
  }

  return { question, answer, isAnswering }
}
