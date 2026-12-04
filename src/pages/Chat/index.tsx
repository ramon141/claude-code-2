import { useState } from 'react'
import ChatSidebar from './components/ChatSidebar'
import NewChatModal from './components/NewChatModal'
import ChatMain from './components/ChatMain'
import { useSessions } from './hooks/useSessions'
import { useQueueRealtime } from './hooks/useQueueRealtime'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useChatPanels } from './hooks/useChatPanels'
import { useNewChatFlow } from './hooks/useNewChatFlow'
import { disposeTerminal } from './terminal/terminalRegistry'

export default function Chat() {
  return <ChatContent />
}

function ChatContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { sessions, isLoading, createSession, isCreating, deleteSession } = useSessions()
  useQueueRealtime()
  const chat = useChatPanels(sessions)
  const newChat = useNewChatFlow({ createSession, onCreated: chat.assignToActive })

  const activeSessionIds = chat.panels.flatMap(p => (p?.id === undefined ? [] : [p.id]))

  const handleDeleteSession = async (chatName: string) => {
    const deletedId = sessions.find(s => s.chatName === chatName)?.id
    await deleteSession(chatName)
    if (deletedId !== undefined) disposeTerminal(deletedId)
    chat.removeSession(chatName)
  }
  useKeyboardShortcuts({ onOpenSearch: () => setSearchOpen(true), onNewChat: () => newChat.open(), onSelectByIndex: chat.selectByIndex })

  return (
    <div className="flex h-screen bg-claude-bg overflow-hidden">
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 animate-fade-in md:hidden" onClick={() => setSidebarOpen(false)} />}
      <ChatSidebar
        sessions={sessions}
        activeSessionIds={activeSessionIds}
        onSelectSession={session => { chat.assignToActive(session); setSidebarOpen(false) }}
        onSelectByChatName={name => { chat.selectByChatName(name); setSidebarOpen(false) }}
        onNewChat={() => newChat.open()}
        onNewChatInProject={newChat.open}
        onDeleteSession={handleDeleteSession}
        isLoading={isLoading}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        searchOpen={searchOpen}
        onSearchOpenChange={setSearchOpen}
      />
      <ChatMain chat={chat} onOpenSidebar={index => { chat.setActivePanelIndex(index); setSidebarOpen(true) }} />
      {newChat.isOpen && <NewChatModal defaultProjectId={newChat.projectId} onConfirm={newChat.create} onClose={newChat.close} isLoading={isCreating} />}
    </div>
  )
}
