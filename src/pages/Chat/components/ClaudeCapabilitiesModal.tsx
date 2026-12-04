import { useState } from 'react'
import { RefreshCw, X } from 'lucide-react'
import { useClaudeCapabilities } from '../hooks/useClaudeCapabilities'
import {
  CAPABILITIES_ERROR,
  CAPABILITIES_LOADING,
  CAPABILITIES_REFRESH,
  CAPABILITIES_TITLE,
  CAPABILITY_TABS,
  EMPTY_LABELS,
  type CapabilityTab,
} from '../constants/capabilities'
import type { ClaudeCapabilities } from '../../../api/generated/models'
import { AgentsList, McpList, ModelsList, SkillsList } from './CapabilityLists'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

interface Props {
  workingDirectory: string
  onClose: () => void
}

const LIST_BY_TAB: Record<CapabilityTab, (props: { capabilities: ClaudeCapabilities }) => JSX.Element> = {
  skills: SkillsList,
  mcp: McpList,
  agents: AgentsList,
  models: ModelsList,
}

function countByTab(capabilities: ClaudeCapabilities, tab: CapabilityTab): number {
  if (tab === 'skills') return capabilities.commands.filter(command => !command.builtin).length
  if (tab === 'mcp') return capabilities.mcpServers.length
  if (tab === 'agents') return capabilities.agents.length
  return capabilities.models.length
}

function TabBar({ tab, onChange, capabilities }: { tab: CapabilityTab; onChange: (tab: CapabilityTab) => void; capabilities?: ClaudeCapabilities }) {
  return (
    <div className="flex flex-wrap gap-1 mb-3">
      {CAPABILITY_TABS.map(item => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
            tab === item.id ? 'bg-claude-primary/10 text-claude-primary' : 'text-claude-muted hover:text-claude-text hover:bg-claude-border'
          }`}
        >
          {item.label}{capabilities ? ` (${countByTab(capabilities, item.id)})` : ''}
        </button>
      ))}
    </div>
  )
}

function Body({ tab, capabilities, isLoading, isError }: { tab: CapabilityTab; capabilities?: ClaudeCapabilities; isLoading: boolean; isError: boolean }) {
  if (isLoading) return <p className="text-sm text-claude-muted py-6 text-center">{CAPABILITIES_LOADING}</p>
  if (isError || !capabilities) return <p className="text-sm text-red-400 py-6 text-center">{CAPABILITIES_ERROR}</p>
  if (countByTab(capabilities, tab) === 0) return <p className="text-sm text-claude-muted py-6 text-center">{EMPTY_LABELS[tab]}</p>
  const List = LIST_BY_TAB[tab]
  return <ul className="space-y-2"><List capabilities={capabilities} /></ul>
}

export default function ClaudeCapabilitiesModal({ workingDirectory, onClose }: Props) {
  useEscapeKey(onClose)
  const [tab, setTab] = useState<CapabilityTab>('skills')
  const { capabilities, isLoading, isError, isRefreshing, refresh } = useClaudeCapabilities(workingDirectory, true)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={onClose} />
      <div className="relative animate-modal-in bg-claude-surface rounded-2xl border border-claude-border p-6 w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-semibold text-claude-text">{CAPABILITIES_TITLE}</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={refresh} disabled={isRefreshing || isLoading} title={CAPABILITIES_REFRESH}
              className="p-1.5 rounded-lg text-claude-muted hover:text-claude-text hover:bg-claude-border transition-colors disabled:opacity-40">
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={onClose} className="text-claude-muted hover:text-claude-text transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <p className="text-xs text-claude-muted font-mono mb-4 truncate">{workingDirectory}</p>
        <TabBar tab={tab} onChange={setTab} capabilities={capabilities} />
        <div className="flex-1 overflow-y-auto min-h-0">
          <Body tab={tab} capabilities={capabilities} isLoading={isLoading} isError={isError} />
        </div>
      </div>
    </div>
  )
}
