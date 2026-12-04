import ActiveChat from './ActiveChat'
import ChatEmptyView from './ChatEmptyView'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

interface Props {
  session: ChatSessionsControllerFind200Item | null
  onOpenSidebar: () => void
  isFocused: boolean
}

export default function ChatArea({ session, onOpenSidebar, isFocused }: Props) {
  if (!session) return <ChatEmptyView onOpenSidebar={onOpenSidebar} />
  return <ActiveChat session={session} onOpenSidebar={onOpenSidebar} isFocused={isFocused} />
}
