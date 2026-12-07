import { Plus, Zap } from 'lucide-react'

// "+" com um raio no canto: cria sem abrir o modal.
export default function QuickAddIcon() {
  return (
    <span className="relative flex w-4 h-4 flex-shrink-0">
      <Plus className="w-3.5 h-3.5" />
      <Zap className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 fill-claude-primary text-claude-primary" />
    </span>
  )
}
