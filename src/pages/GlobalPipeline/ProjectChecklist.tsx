import { Check } from 'lucide-react'
import type { Project } from '../../api/generated/models'
import { NO_PROJECTS_MESSAGE } from './constants'

const CHECKBOX_CLASS =
  'peer appearance-none w-4 h-4 rounded border border-claude-muted bg-transparent cursor-pointer ' +
  'checked:bg-claude-primary checked:border-claude-primary focus-visible:ring-2 focus-visible:ring-claude-primary/40'

interface Props {
  projects: Project[]
  selected: number[]
  onToggle: (projectId: number) => void
}

export default function ProjectChecklist({ projects, selected, onToggle }: Props) {
  return (
    <div className="max-h-48 overflow-y-auto bg-claude-bg border border-claude-border rounded-lg py-1">
      {projects.length === 0 && <p className="px-3 py-2 text-sm text-claude-muted">{NO_PROJECTS_MESSAGE}</p>}
      {projects.map(({ id = 0, name }) => (
        <label key={id} className="flex items-center gap-2.5 px-3 py-1.5 text-sm text-claude-text cursor-pointer hover:bg-claude-border">
          <span className="relative flex flex-shrink-0">
            <input type="checkbox" className={CHECKBOX_CLASS} checked={selected.includes(id)} onChange={() => onToggle(id)} />
            <Check className="absolute inset-0.5 w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
          </span>
          <span className="truncate">{name}</span>
        </label>
      ))}
    </div>
  )
}
