import type React from 'react'
import { forwardRef } from 'react'
import { Send } from 'lucide-react'

interface Props {
  value: string
  disabled: boolean
  sending: boolean
  canSend: boolean
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void
  onSubmit: () => void
}

const PromptTextField = forwardRef<HTMLTextAreaElement, Props>(function PromptTextField(
  { value, disabled, sending, canSend, onChange, onKeyDown, onPaste, onSubmit }, ref,
) {
  return (
    // Texto e envio quebram de linha juntos quando o painel é estreito
    <div className="flex flex-1 basis-60 min-w-0 items-end gap-3">
      <textarea
        ref={ref}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        placeholder="Digite seu prompt... (Enter para enviar, Shift+Enter para nova linha)"
        rows={1}
        disabled={disabled || sending}
        className="flex-1 min-w-0 bg-transparent text-claude-text text-sm outline-none focus:outline-none focus:ring-0 resize-none placeholder:text-claude-muted leading-relaxed disabled:opacity-50 min-h-[1.5rem] self-center"
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSend}
        className="flex-shrink-0 w-9 h-9 bg-claude-primary hover:bg-claude-primary-hover rounded-xl flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {sending
          ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          : <Send className="w-4 h-4 text-white" />}
      </button>
    </div>
  )
})

export default PromptTextField
