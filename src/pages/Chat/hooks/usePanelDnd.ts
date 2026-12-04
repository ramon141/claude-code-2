import { useMemo } from 'react'
import { PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'

export const PANEL_IDS: string[] = ['panel-0', 'panel-1', 'panel-2', 'panel-3']
const DRAG_ACTIVATION_DISTANCE_PX = 8

// Reordenação dos painéis por arrastar e soltar.
export function usePanelDnd<TPanel>(panels: TPanel[], onPanelsChange: (panels: TPanel[]) => void) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE_PX } }))
  const panelIds = useMemo(() => PANEL_IDS.slice(0, panels.length), [panels.length])

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const oldIndex = panelIds.indexOf(String(active.id))
    const newIndex = panelIds.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return
    onPanelsChange(arrayMove(panels, oldIndex, newIndex))
  }

  return { sensors, panelIds, handleDragEnd }
}
