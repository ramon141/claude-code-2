import { ArrowLeft, Plus, Tags } from 'lucide-react'

interface Props {
  onBack: () => void
  onOpenCategories: () => void
  onNewProject: () => void
}

export default function ProjectsHeader({ onBack, onOpenCategories, onNewProject }: Props) {
  return (
    <div className="border-b border-claude-border px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button type="button" onClick={onBack} className="text-claude-muted hover:text-claude-text transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-claude-text font-semibold">Projetos</h1>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCategories}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-claude-border hover:border-claude-primary rounded-lg text-claude-muted hover:text-claude-text text-sm font-medium transition-colors"
        >
          <Tags className="w-4 h-4" />
          Categorias
        </button>
        <button
          type="button"
          onClick={onNewProject}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-claude-primary/10 hover:bg-claude-primary/20 border border-claude-primary/30 rounded-lg text-claude-primary text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Projeto
        </button>
      </div>
    </div>
  )
}
