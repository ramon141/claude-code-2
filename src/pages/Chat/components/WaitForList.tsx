import { Clock, Loader2, Gauge } from 'lucide-react'
import type { Prompt } from '../../../api/generated/models'

const STATUS_ICONS: Record<string, React.ReactNode> = {
  queued: <Clock className="w-3 h-3" />,
  executing: <Loader2 className="w-3 h-3 animate-spin" />,
  rate_limited: <Gauge className="w-3 h-3" />,
}

const CONTENT_PREVIEW_LEN = 60

function promptPreview(content?: string): string {
  if (!content) return ''
  return content.length > CONTENT_PREVIEW_LEN ? `${content.substring(0, CONTENT_PREVIEW_LEN)}…` : content
}

interface PromptOption {
  id: number
  chatName: string
  content: string
  status: string
}

function groupByChat(prompts: Prompt[]): Map<string, PromptOption[]> {
  const map = new Map<string, PromptOption[]>()
  for (const p of prompts) {
    const chat = p.chatName ?? 'sem chat'
    if (!map.has(chat)) map.set(chat, [])
    map.get(chat)!.push({
      id: p.id!,
      chatName: chat,
      content: p.content ?? '',
      status: p.status ?? '',
    })
  }
  return map
}

interface Props {
  prompts: Prompt[]
  selected: number | null
  onPick: (id: number, chatName: string) => void
}

export default function WaitForList({ prompts, selected, onPick }: Props) {
  const groups = groupByChat(prompts)

  if (groups.size === 0) {
    return <p className="text-claude-muted text-xs text-center py-6">Nenhum prompt ativo em outros chats</p>
  }

  return Array.from(groups.entries()).map(([chatName, options]) => (
    <div key={chatName}>
      <p className="px-3 pt-2 pb-1 text-claude-muted text-[10px] uppercase tracking-wider font-medium">
        {chatName}
      </p>
      {options.map(opt => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onPick(opt.id, opt.chatName)}
          className={`w-full text-left px-3 py-2 hover:bg-claude-border transition-colors flex items-start gap-2 ${selected === opt.id ? 'bg-claude-primary/10' : ''}`}
        >
          <span className="flex-shrink-0 mt-0.5 text-claude-muted">{STATUS_ICONS[opt.status] ?? <Clock className="w-3 h-3" />}</span>
          <span className="flex-1 text-claude-text text-xs leading-relaxed">{promptPreview(opt.content)}</span>
        </button>
      ))}
    </div>
  ))
}
