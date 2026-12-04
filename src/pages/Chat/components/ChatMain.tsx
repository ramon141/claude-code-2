import LayoutPicker from './LayoutPicker'
import SplitChatLayout from './SplitChatLayout'
import type { useChatPanels } from '../hooks/useChatPanels'

interface Props {
  chat: ReturnType<typeof useChatPanels>
  onOpenSidebar: (panelIndex: number) => void
}

export default function ChatMain({ chat, onOpenSidebar }: Props) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden min-w-0 min-h-0">
      <LayoutPicker layout={chat.layout} onChange={chat.changeLayout} />
      <SplitChatLayout
        panels={chat.panels}
        layout={chat.layout}
        activePanelIndex={chat.activePanelIndex}
        onPanelsChange={chat.setPanels}
        onActivePanelChange={chat.setActivePanelIndex}
        onClosePanel={chat.closePanel}
        onOpenSidebar={onOpenSidebar}
      />
    </div>
  )
}
