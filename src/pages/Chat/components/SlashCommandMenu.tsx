import Spinner from '../../../components/ui/Spinner'
import { SKILLS_LOADING_LABEL, type SlashCommand } from '../constants/slashCommands'

interface Props {
  commands: SlashCommand[]
  isLoading: boolean
  activeIndex: number
  onSelect: (command: SlashCommand) => void
  onHover: (index: number) => void
}

function LoadingRow() {
  return (
    <div role="status" className="flex items-center gap-2 px-4 py-2 border-t border-claude-border first:border-t-0 text-claude-muted text-xs">
      <Spinner size="sm" className="border-claude-primary border-t-transparent" />
      <span className="animate-pulse">{SKILLS_LOADING_LABEL}</span>
    </div>
  )
}

export default function SlashCommandMenu({ commands, isLoading, activeIndex, onSelect, onHover }: Props) {
  if (commands.length === 0 && !isLoading) return null

  return (
    <div className="absolute animate-popover-in origin-bottom-left bottom-full left-0 mb-2 w-full max-w-md bg-claude-surface border border-claude-border rounded-xl overflow-hidden shadow-xl z-10">
      {commands.map((item, index) => (
        <button
          key={item.command}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            onSelect(item)
          }}
          onMouseEnter={() => onHover(index)}
          className={`w-full flex items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
            index === activeIndex ? 'bg-claude-primary/20' : 'hover:bg-claude-border/40'
          }`}
        >
          <span className="text-claude-text text-sm font-mono">{item.command}</span>
          <span className="text-claude-muted text-xs truncate">{item.description}</span>
        </button>
      ))}
      {isLoading && <LoadingRow />}
    </div>
  )
}
