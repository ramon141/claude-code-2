const MASK = '••••••••'

interface Props {
  label: string
  onEdit: () => void
}

// Token já salvo: mostra mascarado e só libera o campo quando pedem para alterar.
export default function MaskedTokenField({ label, onEdit }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-claude-muted text-xs font-medium uppercase tracking-wide">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={MASK}
          disabled
          className="flex-1 bg-claude-bg border border-claude-border rounded-lg px-3 py-2 text-claude-muted text-sm opacity-60 cursor-not-allowed"
        />
        <button type="button" onClick={onEdit} className="text-claude-primary text-xs hover:underline whitespace-nowrap">
          Alterar
        </button>
      </div>
    </div>
  )
}
