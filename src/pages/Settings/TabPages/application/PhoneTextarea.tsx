interface Props {
  value: string
  onChange: (value: string) => void
  rows: number
  disabled?: boolean
}

export default function PhoneTextarea({ value, onChange, rows, disabled = false }: Props) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      spellCheck={false}
      placeholder="11999998888"
      disabled={disabled}
      className="bg-claude-surface border border-claude-border rounded-lg px-3 py-2 text-claude-text text-sm font-mono outline-none focus:border-claude-primary transition-colors placeholder:text-claude-muted resize-y disabled:opacity-40"
    />
  )
}
