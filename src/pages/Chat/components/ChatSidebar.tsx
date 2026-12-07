import { Plus, Settings, X, FolderOpen, Search, GitFork } from 'lucide-react'
const logo = '/favicon.webp'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../../lib/utils'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import ChatSearchModal from './ChatSearchModal'
import { useResizableSidebar } from '../hooks/useResizableSidebar'
import SessionList from './SessionList'

interface Props {
  sessions: ChatSessionsControllerFind200Item[]
  activeSessionIds: number[]
  onSelectSession: (session: ChatSessionsControllerFind200Item) => void
  onSelectByChatName: (chatName: string) => void
  onNewChat: () => void
  onNewChatInProject: (projectId: number) => void
  onQuickChatInProject: (projectId: number) => void
  onDeleteSession: (chatName: string) => Promise<void>
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  searchOpen: boolean
  onSearchOpenChange: (open: boolean) => void
}

interface NavLinkProps {
  icon: React.ReactNode
  label: string
  onClick: () => void
}

function NavLink({ icon, label, onClick }: NavLinkProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors text-claude-muted hover:bg-overlay/6 hover:text-claude-text"
    >
      {icon}
      {label}
    </button>
  )
}

const OUTLINE_BUTTON_CLASS = 'flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors text-claude-muted hover:bg-overlay/6 hover:text-claude-text border border-claude-border'

function ResizeHandle({ isResizing, onStart, onReset }: { isResizing: boolean; onStart: (e: React.MouseEvent) => void; onReset: () => void }) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      title="Arraste para redimensionar (duplo clique para restaurar)"
      onMouseDown={onStart}
      onDoubleClick={onReset}
      className={cn(
        'hidden md:block absolute top-0 -right-1 w-2 h-full cursor-col-resize z-50 transition-colors',
        isResizing ? 'bg-claude-primary/40' : 'hover:bg-claude-primary/30'
      )}
    />
  )
}

interface HeaderProps {
  onClose: () => void
  onNewChat: () => void
  onSearch: () => void
  onPipeline: () => void
}

function SidebarHeader({ onClose, onNewChat, onSearch, onPipeline }: HeaderProps) {
  return (
    <div className="px-4 py-4 border-b border-claude-border flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg overflow-hidden flex-shrink-0">
          <img src={logo} alt="ClaudePanel" className="w-full h-full object-cover" />
        </div>
        <span className="text-claude-text font-semibold text-sm flex-1">ClaudePanel</span>
        <button type="button" onClick={onClose} className="md:hidden p-1 text-claude-muted hover:text-claude-text transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <button type="button" onClick={onNewChat}
        className="flex items-center gap-2 w-full px-3 py-2 bg-claude-primary/10 hover:bg-claude-primary/20 border border-claude-primary/30 rounded-xl text-claude-primary text-sm font-medium transition-colors">
        <Plus className="w-4 h-4" />Novo Chat
      </button>
      <button type="button" onClick={onSearch} className={OUTLINE_BUTTON_CLASS}><Search className="w-4 h-4" />Buscar</button>
      <button type="button" onClick={onPipeline} className={OUTLINE_BUTTON_CLASS}><GitFork className="w-4 h-4" />Pipeline Global</button>
    </div>
  )
}

export default function ChatSidebar({ sessions, activeSessionIds, onSelectSession, onSelectByChatName, onNewChat, onNewChatInProject, onQuickChatInProject, onDeleteSession, isLoading, isOpen, onClose, searchOpen, onSearchOpenChange }: Props) {
  const navigate = useNavigate()
  const { width, isResizing, startResize, resetWidth } = useResizableSidebar()
  const asideClass = cn(
    'flex-shrink-0 bg-claude-surface border-r border-claude-border flex flex-col h-screen',
    // Limita a largura salva para o chat não ficar espremido em janelas estreitas
    'max-w-[85vw] md:max-w-[35vw]',
    'fixed md:sticky top-0 z-40 transition-transform',
    isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
  )

  return (
    <>
      <aside style={{ width }} className={asideClass}>
        <ResizeHandle isResizing={isResizing} onStart={startResize} onReset={resetWidth} />
        <SidebarHeader onClose={onClose} onNewChat={onNewChat} onSearch={() => onSearchOpenChange(true)} onPipeline={() => navigate('/pipeline')} />
        <SessionList sessions={sessions} activeSessionIds={activeSessionIds} isLoading={isLoading} onSelectSession={onSelectSession} onDeleteSession={onDeleteSession} onNewChatInProject={onNewChatInProject} onQuickChatInProject={onQuickChatInProject} />
        <div className="px-2 py-3 border-t border-claude-border space-y-0.5">
          <NavLink icon={<FolderOpen className="w-4 h-4" />} label="Projetos" onClick={() => navigate('/projects')} />
          <NavLink icon={<Settings className="w-4 h-4" />} label="Configurações" onClick={() => navigate('/settings')} />
        </div>
      </aside>
      {searchOpen && <ChatSearchModal onSelect={onSelectByChatName} onClose={() => onSearchOpenChange(false)} />}
    </>
  )
}
