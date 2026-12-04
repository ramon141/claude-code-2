import { Controller, type Control, type UseFormRegister, type UseFormTrigger } from 'react-hook-form'
import type { AskedQuestion } from '../../../api/generated/models'
import { MULTI_SELECT_HINT, OTHER_PLACEHOLDER, SELECT_REQUIRED_MESSAGE } from '../constants/questions'
import type { QuestionFormValues } from '../types/question'
import QuestionOptionList from './QuestionOptionList'

interface Props {
  index: number
  question: AskedQuestion
  control: Control<QuestionFormValues>
  register: UseFormRegister<QuestionFormValues>
  trigger: UseFormTrigger<QuestionFormValues>
  errorMessage?: string
}

const otherInputClass =
  'w-full h-9 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

export default function QuestionField({ index, question, control, register, trigger, errorMessage }: Props) {
  const selectedName = `answers.${index}.selected` as const
  const otherName = `answers.${index}.other` as const

  return (
    <fieldset className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-claude-primary bg-claude-primary/10 rounded px-1.5 py-0.5">{question.header}</span>
        <legend className="text-sm text-claude-text font-medium">{question.question}</legend>
      </div>
      {question.multiSelect && <p className="text-xs text-claude-muted">{MULTI_SELECT_HINT}</p>}
      <Controller
        control={control}
        name={selectedName}
        rules={{
          validate: (selected, form) =>
            selected.length > 0 || (form.answers[index]?.other ?? '').trim().length > 0 || SELECT_REQUIRED_MESSAGE,
        }}
        render={({ field }) => (
          <QuestionOptionList options={question.options} multiSelect={question.multiSelect} value={field.value} onChange={field.onChange} />
        )}
      />
      <input
        type="text"
        placeholder={OTHER_PLACEHOLDER}
        {...register(otherName, { onChange: () => void trigger(selectedName) })}
        className={otherInputClass}
      />
      {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}
    </fieldset>
  )
}
