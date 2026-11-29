import { Controller } from 'react-hook-form'
import type { Control, FieldError } from 'react-hook-form'
import type { ChatSessionsControllerFind200Item } from '../../api/generated/models'
import { cn } from '../../lib/utils'
import { CHAT_PLACEHOLDER, CHAT_REQUIRED_MESSAGE, FIELD_CLASS, LABEL_CLASS } from './constants'
import type { PromptFormValues } from './PromptForm'

interface Props {
  control: Control<PromptFormValues>
  sessions: ChatSessionsControllerFind200Item[]
  error?: FieldError
}

export default function ChatTargetField({ control, sessions, error }: Props) {
  return (
    <div>
      <label className={LABEL_CLASS}>Chat de destino</label>
      <Controller
        name="chatName"
        control={control}
        rules={{ required: CHAT_REQUIRED_MESSAGE }}
        render={({ field }) => (
          <select {...field} className={cn(FIELD_CLASS, 'appearance-none cursor-pointer')}>
            <option value="">{CHAT_PLACEHOLDER}</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.chatName ?? ''}>{s.chatName} — {s.projectName}</option>
            ))}
          </select>
        )}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error.message}</p>}
    </div>
  )
}
