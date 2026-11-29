import { useForm } from 'react-hook-form'
import type { ChatSessionsControllerFind200Item } from '../../api/generated/models'
import { cn } from '../../lib/utils'
import ChatTargetField from './ChatTargetField'
import PromptFormActions from './PromptFormActions'
import { CONTENT_REQUIRED_MESSAGE, FIELD_CLASS, LABEL_CLASS } from './constants'

export type PromptFormValues = { chatName: string; content: string }

interface Props {
  sessions: ChatSessionsControllerFind200Item[]
  isLoading: boolean
  onSubmit: (values: PromptFormValues) => Promise<void>
  onCancel: () => void
}

export default function PromptForm({ sessions, isLoading, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<PromptFormValues>({
    defaultValues: { chatName: '', content: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <ChatTargetField control={control} sessions={sessions} error={errors.chatName} />
      <div>
        <label className={LABEL_CLASS}>Prompt</label>
        <textarea
          {...register('content', { validate: (value) => value.trim() !== '' || CONTENT_REQUIRED_MESSAGE })}
          placeholder="O que o Claude deve fazer?"
          rows={5}
          className={cn(FIELD_CLASS, 'placeholder:text-claude-muted resize-none')}
        />
        {errors.content && <p className="text-xs text-red-400 mt-1">{errors.content.message}</p>}
      </div>
      <PromptFormActions isLoading={isLoading} onCancel={onCancel} />
    </form>
  )
}
