import type { QuestionOption } from '../../../api/generated/models'

interface OptionButtonProps {
  option: QuestionOption
  checked: boolean
  multiSelect: boolean
  onToggle: () => void
}

function OptionButton({ option, checked, multiSelect, onToggle }: OptionButtonProps) {
  const marker = multiSelect ? 'rounded' : 'rounded-full'
  return (
    <button
      type="button"
      role={multiSelect ? 'checkbox' : 'radio'}
      aria-checked={checked}
      onClick={onToggle}
      className={`flex items-start gap-2 text-left rounded-lg border px-3 py-2 transition-colors ${
        checked ? 'border-claude-primary bg-claude-primary/10' : 'border-claude-border hover:bg-claude-border/40'
      }`}
    >
      <span className={`mt-0.5 w-3.5 h-3.5 flex-shrink-0 border ${marker} ${checked ? 'border-claude-primary bg-claude-primary' : 'border-claude-muted'}`} />
      <span className="min-w-0">
        <span className="block text-sm text-claude-text font-medium">{option.label}</span>
        <span className="block text-xs text-claude-muted">{option.description}</span>
        {checked && option.preview && (
          <pre className="mt-2 text-xs text-claude-text bg-claude-bg border border-claude-border rounded-md p-2 overflow-x-auto whitespace-pre-wrap">{option.preview}</pre>
        )}
      </span>
    </button>
  )
}

interface Props {
  options: QuestionOption[]
  multiSelect: boolean
  value: string[]
  onChange: (labels: string[]) => void
}

export default function QuestionOptionList({ options, multiSelect, value, onChange }: Props) {
  const toggle = (label: string) => {
    if (!multiSelect) return onChange([label])
    onChange(value.includes(label) ? value.filter(item => item !== label) : [...value, label])
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map(option => (
        <OptionButton
          key={option.label}
          option={option}
          checked={value.includes(option.label)}
          multiSelect={multiSelect}
          onToggle={() => toggle(option.label)}
        />
      ))}
    </div>
  )
}
