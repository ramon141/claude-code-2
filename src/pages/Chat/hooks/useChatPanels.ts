import { useCallback, useMemo, useState } from 'react'
import { adjustPanelsForLayout, defaultLayoutForCount, LAYOUT_PANEL_COUNT } from '../types/layout'
import type { LayoutType } from '../types/layout'
import type { ChatSessionsControllerFind200Item } from '../../../api/generated/models'

type Session = ChatSessionsControllerFind200Item
export type PanelSession = Session | null

// O painel guarda qual chat está aberto; os dados dele vêm sempre da lista atual. Sem isso,
// ficaria a cópia do momento da seleção (ex.: chat novo ainda sem Session ID).
function useLivePanels(panels: PanelSession[], sessions: Session[]): PanelSession[] {
  return useMemo(
    () => panels.map(panel => panel && (sessions.find(s => s.id === panel.id) ?? panel)),
    [panels, sessions],
  )
}

// Painéis do chat (qual sessão em cada um), layout e painel ativo.
export function useChatPanels(sessions: Session[]) {
  const [panels, setPanels] = useState<PanelSession[]>([null])
  const [layout, setLayout] = useState<LayoutType>('single')
  const [activePanelIndex, setActivePanelIndex] = useState(0)
  const livePanels = useLivePanels(panels, sessions)

  const assignToActive = useCallback((session: Session) => {
    setPanels(prev => prev.map((panel, index) => index === activePanelIndex ? session : panel))
  }, [activePanelIndex])

  const selectByChatName = (chatName: string) => {
    const found = sessions.find(s => s.chatName === chatName)
    if (found) assignToActive(found)
  }

  const selectByIndex = useCallback((index: number) => {
    const session = sessions[index]
    if (session) assignToActive(session)
  }, [sessions, assignToActive])

  const removeSession = (chatName: string) => setPanels(prev => prev.map(p => p?.chatName === chatName ? null : p))

  const changeLayout = (newLayout: LayoutType) => {
    setLayout(newLayout)
    setPanels(prev => adjustPanelsForLayout(prev, newLayout, null))
    if (activePanelIndex >= LAYOUT_PANEL_COUNT[newLayout]) setActivePanelIndex(0)
  }

  const closePanel = (index: number) => {
    const remaining = panels.filter((_, i) => i !== index)
    setLayout(defaultLayoutForCount(remaining.length))
    setPanels(remaining)
    setActivePanelIndex(Math.min(activePanelIndex, remaining.length - 1))
  }

  return { panels: livePanels, setPanels, layout, activePanelIndex, setActivePanelIndex, assignToActive, selectByChatName, selectByIndex, removeSession, changeLayout, closePanel }
}
