interface Props {
  selected: number
  useWaitResponse: boolean
  onClear: () => void
}

export default function WaitForFooter({ selected, useWaitResponse, onClear }: Props) {
  return (
    <div className="px-3 py-2 border-t border-claude-border space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-claude-primary text-xs">Selecionado: #{selected}</span>
        <button type="button" onClick={onClear} className="text-claude-muted hover:text-claude-text text-xs">
          Limpar
        </button>
      </div>
      {useWaitResponse && (
        <p className="text-claude-muted text-[11px] leading-relaxed">
          Use <code className="text-claude-primary bg-claude-bg px-1 rounded">{'{{resposta}}'}</code> no texto para inserir a resposta. Se omitido, ela é adicionada ao final.
        </p>
      )}
    </div>
  )
}
