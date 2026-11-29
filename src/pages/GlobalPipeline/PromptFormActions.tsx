interface Props {
  isLoading: boolean
  onCancel: () => void
}

export default function PromptFormActions({ isLoading, onCancel }: Props) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onCancel}
        className="flex-1 h-10 border border-claude-border text-claude-muted hover:text-claude-text rounded-xl text-sm font-medium transition-colors">
        Cancelar
      </button>
      <button type="submit" disabled={isLoading}
        className="flex-1 h-10 bg-claude-primary hover:bg-claude-primary/80 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {isLoading && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        Adicionar como Rascunho
      </button>
    </div>
  )
}
