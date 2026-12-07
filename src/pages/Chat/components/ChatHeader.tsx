import { AlertButton, ChatTokensTotal, CopySessionIdButton, HamburgerButton, OpenEditorButton } from './ChatHeaderActions'
import CapabilitiesButton from './CapabilitiesButton'
import AutoNameBadge from './AutoNameBadge'
import RenameChatButton from './RenameChatButton'
import { ExportButton, GitIndicator, SearchToggleButton, SelectModeButton } from './ChatToolbarButtons'
import { useChatAlert } from '../hooks/useChatAlert'
import { useExportChat } from '../hooks/useExportChat'
import type { ChatSessionsControllerFind200Item, ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'

interface Props {
  session: ChatSessionsControllerFind200Item
  prompts: ChatSessionsControllerGetPrompts200Item[]
  projectWorkDir: string | undefined
  workingDirectory: string
  selectMode: boolean
  showSearch: boolean
  onToggleSelectMode: () => void
  onToggleSearch: () => void
  onOpenSidebar: () => void
}

function Toolbar({ session, prompts, workingDirectory, selectMode, showSearch, onToggleSelectMode, onToggleSearch }: Props) {
  const { alertEnabled, toggleAlert, isAlarming, dismissAlarm } = useChatAlert(session.id, session.chatName, prompts)
  const { exportAsMarkdown } = useExportChat(session.chatName, prompts)
  return (
    <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
      <ChatTokensTotal prompts={prompts} />
      <CopySessionIdButton sessionId={session.sessionId} />
      <OpenEditorButton workingDirectory={session.workingDirectory} />
      <CapabilitiesButton workingDirectory={workingDirectory} />
      <SelectModeButton active={selectMode} onToggle={onToggleSelectMode} />
      <GitIndicator hasGit={session.hasGit ?? false} />
      <ExportButton disabled={!prompts.length} onExport={exportAsMarkdown} />
      <AlertButton alertEnabled={alertEnabled} isAlarming={isAlarming} onToggle={toggleAlert} onDismiss={dismissAlarm} />
      <SearchToggleButton active={showSearch} onToggle={onToggleSearch} />
    </div>
  )
}

export default function ChatHeader(props: Props) {
  const { session, projectWorkDir, onOpenSidebar } = props
  return (
    <div className="px-4 py-3 border-b border-claude-border flex-shrink-0 flex flex-wrap items-center gap-2">
      <HamburgerButton onClick={onOpenSidebar} />
      <div className="min-w-0 flex-1 basis-40">
        <div className="flex items-center gap-1.5 min-w-0">
          <h2 className="text-claude-text font-semibold text-sm truncate">{session.chatName}</h2>
          {session.isAutoName && <AutoNameBadge />}
          <RenameChatButton chatName={session.chatName ?? ''} />
        </div>
        {projectWorkDir && <p className="text-claude-muted text-xs font-mono mt-0.5 truncate">{projectWorkDir}</p>}
      </div>
      <Toolbar {...props} />
    </div>
  )
}
