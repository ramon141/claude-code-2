import { useForm } from 'react-hook-form'
import { MessageCircleQuestion } from 'lucide-react'
import { toast } from 'react-toastify'
import type { AskedQuestion, PendingQuestion } from '../../../api/generated/models'
import type { QuestionReply } from '../hooks/usePendingQuestion'
import {
  ANSWER_ERROR_MESSAGE,
  ANSWER_SEPARATOR,
  EMPTY_ANSWER,
  QUESTION_TITLE,
} from '../constants/questions'
import type { AnswerValue, QuestionFormValues } from '../types/question'
import QuestionActions from './QuestionActions'
import QuestionField from './QuestionField'

interface Props {
  question: PendingQuestion
  isSubmitting: boolean
  onAnswer: (reply: QuestionReply) => Promise<void>
}

// Resposta livre ("Outro") substitui a escolha numa pergunta de opção única e
// se soma às escolhas numa de múltipla seleção.
function buildAnswer(question: AskedQuestion, value: AnswerValue): string {
  const other = value.other.trim()
  if (!question.multiSelect && other) return other
  return [...value.selected, ...(other ? [other] : [])].join(ANSWER_SEPARATOR)
}

function buildAnswers(questions: AskedQuestion[], values: AnswerValue[]): Record<string, string> {
  return Object.fromEntries(questions.map((item, index) => [item.question, buildAnswer(item, values[index] ?? EMPTY_ANSWER)]))
}

// Montar com key={question.questionId}: cada pergunta nova começa com o formulário limpo.
export default function QuestionPanel({ question, isSubmitting, onAnswer }: Props) {
  const { control, register, handleSubmit, trigger, formState: { errors } } = useForm<QuestionFormValues>({
    defaultValues: { answers: question.questions.map(() => ({ ...EMPTY_ANSWER })) },
  })

  const send = async (reply: QuestionReply) => {
    try {
      await onAnswer(reply)
    } catch {
      toast.error(ANSWER_ERROR_MESSAGE)
    }
  }

  const onSubmit = (values: QuestionFormValues) => send({ skipped: false, answers: buildAnswers(question.questions, values.answers) })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex-shrink-0 border-t border-claude-border bg-claude-surface px-4 py-3 max-h-[55vh] overflow-y-auto animate-fade-in">
      <div className="flex items-center gap-2 mb-3 text-claude-primary">
        <MessageCircleQuestion className="w-4 h-4" />
        <h3 className="text-sm font-semibold">{QUESTION_TITLE}</h3>
      </div>
      <div className="space-y-4">
        {question.questions.map((item, index) => (
          <QuestionField
            key={item.question}
            index={index}
            question={item}
            control={control}
            register={register}
            trigger={trigger}
            errorMessage={errors.answers?.[index]?.selected?.message}
          />
        ))}
      </div>
      <QuestionActions isSubmitting={isSubmitting} onSkip={() => void send({ skipped: true, answers: {} })} />
    </form>
  )
}
