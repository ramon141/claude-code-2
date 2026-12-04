import { MessageSquare } from 'lucide-react'
import { HamburgerButton } from './ChatHeaderActions'

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-claude-surface border border-claude-border flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-claude-muted" />
      </div>
      <h2 className="text-claude-text text-lg font-semibold mb-2">Selecione um chat</h2>
      <p className="text-claude-muted text-sm max-w-xs">
        Escolha um chat na sidebar ou crie um novo para começar a conversar.
      </p>
    </div>
  )
}

function NoSessionInput() {
  return (
    <div className="p-4 border-t border-claude-border">
      <div className="flex items-center gap-3 bg-claude-surface border border-claude-border rounded-2xl px-4 py-3 opacity-40 cursor-not-allowed">
        <span className="flex-1 text-claude-muted text-sm">Selecione um chat para começar...</span>
      </div>
    </div>
  )
}

export default function ChatEmptyView({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  return (
    <div className="flex-1 flex flex-col bg-claude-bg min-w-0">
      <div className="px-4 py-3 border-b border-claude-border flex items-center md:hidden">
        <HamburgerButton onClick={onOpenSidebar} />
      </div>
      <EmptyState />
      <NoSessionInput />
    </div>
  )
}
