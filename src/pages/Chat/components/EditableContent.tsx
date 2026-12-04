import { useState, useRef, useEffect } from 'react'
import { Check, X } from 'lucide-react'
import { usePromptsControllerUpdateById } from '../../../api/generated/api'

export default function EditableContent({ promptId, content, onCancel, onSaved }: { promptId: number; content: string; onCancel: () => void; onSaved: () => void }) {
  const [value, setValue] = useState(content)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { mutateAsync, isPending } = usePromptsControllerUpdateById()

  useEffect(() => {
    textareaRef.current?.focus()
    textareaRef.current?.setSelectionRange(value.length, value.length)
  }, [value.length])

  const save = async () => {
    if (value.trim() === content.trim()) { onCancel(); return }
    await mutateAsync({ id: promptId, data: { content: value.trim() } })
    onSaved()
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void save()
    if (e.key === 'Escape') onCancel()
  }

  return (
    <div className="space-y-2">
      <textarea ref={textareaRef} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={handleKey}
        rows={Math.max(2, value.split('\n').length)}
        className="w-full bg-claude-bg border border-claude-primary/50 rounded-xl px-3 py-2 text-claude-text text-sm resize-none focus:outline-none focus:border-claude-primary" />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-claude-muted hover:text-claude-text transition-colors">
          <X className="w-3.5 h-3.5" />Cancelar
        </button>
        <button type="button" onClick={() => void save()} disabled={isPending || !value.trim()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-claude-primary/20 text-claude-primary hover:bg-claude-primary/30 transition-colors disabled:opacity-50">
          <Check className="w-3.5 h-3.5" />Salvar
        </button>
      </div>
    </div>
  )
}
