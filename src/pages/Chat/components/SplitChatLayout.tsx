import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable'
import { cn } from '../../../lib/utils'
import SortablePanel from './SortablePanel'
import { PANEL_IDS, usePanelDnd } from '../hooks/usePanelDnd'
import { useTerminalToggle } from '../hooks/useTerminalToggle'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'
import type { LayoutType } from '../types/layout'
import { LAYOUT_GRID_CLASS } from '../types/layout'

type PanelSession = ChatSessionsControllerFind200Item | null

interface Props {
  panels: PanelSession[]
  layout: LayoutType
  activePanelIndex: number
  onPanelsChange: (panels: PanelSession[]) => void
  onActivePanelChange: (index: number) => void
  onClosePanel: (index: number) => void
  onOpenSidebar: (panelIndex: number) => void
}

export default function SplitChatLayout({ panels, layout, activePanelIndex, onPanelsChange, onActivePanelChange, onClosePanel, onOpenSidebar }: Props) {
  const { sensors, panelIds, handleDragEnd } = usePanelDnd(panels, onPanelsChange)
  const { terminalSessionIds, toggleTerminal } = useTerminalToggle()

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={panelIds} strategy={rectSortingStrategy}>
        <div className={cn('flex-1 grid gap-px bg-claude-border overflow-hidden min-h-0', LAYOUT_GRID_CLASS[layout])}>
          {panels.map((session, index) => {
            const pid = PANEL_IDS[index] ?? `panel-${index}`
            return (
              <SortablePanel
                key={pid}
                panelId={pid}
                session={session}
                isFocused={activePanelIndex === index}
                canClose={panels.length > 1}
                isColSpan2={layout === 'three' && index === 2}
                onFocus={() => onActivePanelChange(index)}
                onClose={() => onClosePanel(index)}
                onOpenSidebar={() => onOpenSidebar(index)}
                isTerminalOpen={session?.id !== undefined && terminalSessionIds.includes(session.id)}
                onToggleTerminal={toggleTerminal}
              />
            )
          })}
        </div>
      </SortableContext>
    </DndContext>
  )
}
