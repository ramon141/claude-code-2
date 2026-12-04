import type { ClaudeCapabilities, ClaudeMcpServer } from '../../../api/generated/models'
import { MCP_STATUS_CLASSES, MCP_STATUS_LABELS, SLASH_PREFIX } from '../constants/capabilities'

interface ItemProps {
  title: string
  subtitle?: string
  description?: string
  badge?: React.ReactNode
  children?: React.ReactNode
}

function Item({ title, subtitle, description, badge, children }: ItemProps) {
  return (
    <li className="rounded-lg border border-claude-border bg-claude-bg px-3 py-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm text-claude-text font-mono truncate">{title}</span>
        {subtitle && <span className="text-xs text-claude-muted font-mono truncate">{subtitle}</span>}
        {badge && <span className="ml-auto flex-shrink-0">{badge}</span>}
      </div>
      {description && <p className="text-xs text-claude-muted mt-1">{description}</p>}
      {children}
    </li>
  )
}

function McpStatusBadge({ server }: { server: ClaudeMcpServer }) {
  return (
    <span className={`text-[10px] font-semibold rounded px-1.5 py-0.5 ${MCP_STATUS_CLASSES[server.status]}`}>
      {MCP_STATUS_LABELS[server.status]}
    </span>
  )
}

function McpTools({ server }: { server: ClaudeMcpServer }) {
  if (server.tools.length === 0) return null
  return (
    <details className="mt-1">
      <summary className="text-xs text-claude-muted cursor-pointer select-none">{server.tools.length} ferramenta(s)</summary>
      <ul className="mt-1 space-y-0.5">
        {server.tools.map(tool => (
          <li key={tool.name} className="text-xs text-claude-muted font-mono truncate" title={tool.description ?? undefined}>{tool.name}</li>
        ))}
      </ul>
    </details>
  )
}

export function SkillsList({ capabilities }: { capabilities: ClaudeCapabilities }) {
  const custom = capabilities.commands.filter(command => !command.builtin)
  return (
    <>
      {custom.map(command => (
        <Item key={command.name} title={`${SLASH_PREFIX}${command.name}`} subtitle={command.argumentHint} description={command.description} />
      ))}
    </>
  )
}

export function McpList({ capabilities }: { capabilities: ClaudeCapabilities }) {
  return (
    <>
      {capabilities.mcpServers.map(server => (
        <Item key={server.name} title={server.name} subtitle={server.scope ?? undefined} description={server.error ?? undefined} badge={<McpStatusBadge server={server} />}>
          <McpTools server={server} />
        </Item>
      ))}
    </>
  )
}

export function AgentsList({ capabilities }: { capabilities: ClaudeCapabilities }) {
  return (
    <>
      {capabilities.agents.map(agent => (
        <Item key={agent.name} title={agent.name} description={agent.description} />
      ))}
    </>
  )
}

export function ModelsList({ capabilities }: { capabilities: ClaudeCapabilities }) {
  return (
    <>
      {capabilities.models.map(model => (
        <Item key={model.value} title={model.displayName} subtitle={model.value} description={model.description} />
      ))}
    </>
  )
}
