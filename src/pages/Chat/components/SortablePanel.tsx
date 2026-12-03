import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '../../../lib/utils'
import { isTauri } from '@tauri-apps/api/core'
import {
  useChatSessionsControllerFind,
  useProjectsControllerFindById,
} from '../../../api/generated/api'
import ChatArea from './ChatArea'
import PanelHeader from './PanelHeader'
import TerminalView from './TerminalView'
import { useTerminalSync } from '../hooks/useTerminalSync'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface Props {
  panelId: string
  session: ChatSessionsControllerFind200Item | null
  isFocused: boolean
  canClose: boolean
  isColSpan2: boolean
  isTerminalOpen: boolean
  onFocus: () => void
  onClose: () => void
  onOpenSidebar: () => void
  onToggleTerminal: (sessionId: number) => void
}

// A sessão guardada no painel envelhece: pasta e ID do Claude vêm das consultas atuais.
function useTerminalTarget(session: ChatSessionsControllerFind200Item | null) {
  const { data: project } = useProjectsControllerFindById(session?.projectId ?? 0, {
    query: { enabled: !!session?.projectId },
  })
  const { data: sessions } = useChatSessionsControllerFind()
  const sessionId = session?.id
  const current = sessions?.find(item => item.id === sessionId)
  const workingDirectory = project?.workDir
  if (!isTauri() || sessionId === undefined || !current || !workingDirectory) return null
  return { sessionId, workingDirectory, claudeSessionId: current.sessionId ?? null }
}

export default function SortablePanel(props: Props) {
  const { panelId, session, isFocused, isColSpan2 } = props
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: panelId })
  const target = useTerminalTarget(session)
  const showTerminal = target !== null && props.isTerminalOpen
  useTerminalSync(showTerminal ? (session?.chatName ?? null) : null)

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex flex-col overflow-hidden min-h-0',
        isFocused && 'ring-2 ring-inset ring-claude-primary',
        isDragging && 'opacity-40 z-50',
        isColSpan2 && 'col-span-2',
      )}
      onClick={props.onFocus}
    >
      <PanelHeader
        dragProps={{ ...attributes, ...listeners }}
        isFocused={isFocused}
        canClose={props.canClose}
        canUseTerminal={target !== null}
        isTerminalOpen={showTerminal}
        onToggleTerminal={() => { if (target) props.onToggleTerminal(target.sessionId) }}
        onClose={props.onClose}
      />
      {/* O chat só é ocultado, para não perder o rascunho do prompt. */}
      <div className={cn('flex-1 flex-col min-h-0', showTerminal ? 'hidden' : 'flex')}>
        <ChatArea session={session} onOpenSidebar={props.onOpenSidebar} isFocused={isFocused} />
      </div>
      {showTerminal && <TerminalView key={target.sessionId} {...target} />}
    </div>
  )
}
