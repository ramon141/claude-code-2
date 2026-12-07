import { StopCircle } from 'lucide-react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import DiffBlock from './DiffBlock'
import WaitingBadge from './WaitingBadge'
import PromptOutput from './PromptOutput'
import CopyReplyButton from './CopyReplyButton'
import { TokensBadge } from './MessageBadges'
import { StatusBadge, isActive, isCancellable } from './messageStatus'

interface Props {
  prompt: ChatSessionsControllerGetPrompts200Item
  previousTokensTotal?: number | null
  outputMatchesQuery: boolean
  onCancel?: (id: number) => void
}

const TYPING_DOT_DELAYS_MS = [0, 150, 300]

function TypingIndicator() {
  return (
    <div className="bg-claude-surface border border-claude-border rounded-2xl rounded-tl-sm px-4 py-3">
      <div className="flex gap-1.5">
        {TYPING_DOT_DELAYS_MS.map(delay => (
          <span key={delay} className="w-1.5 h-1.5 rounded-full bg-claude-muted animate-bounce" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </div>
    </div>
  )
}

function StopButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
    >
      <StopCircle className="w-3 h-3" />
      Parar
    </button>
  )
}

function ReplyHeader({ prompt, previousTokensTotal, onCancel }: Omit<Props, 'outputMatchesQuery'>) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="w-6 h-6 rounded-full bg-claude-primary flex items-center justify-center flex-shrink-0">
        <span className="text-white text-xs font-bold">C</span>
      </div>
      <StatusBadge status={prompt.status} />
      <TokensBadge inputTokens={prompt.inputTokens} outputTokens={prompt.outputTokens} previousTotal={previousTokensTotal} />
      {prompt.waitForPromptId != null && prompt.status === 'queued' && <WaitingBadge waitForPromptId={prompt.waitForPromptId} />}
      {prompt.output && <CopyReplyButton text={prompt.output} />}
      {isCancellable(prompt.status) && <StopButton onClick={() => onCancel?.(prompt.id!)} />}
    </div>
  )
}

export default function AssistantReply({ prompt, previousTokensTotal, outputMatchesQuery, onCancel }: Props) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[90%] min-w-0 space-y-2.5">
        <ReplyHeader prompt={prompt} previousTokensTotal={previousTokensTotal} onCancel={onCancel} />
        {prompt.output && <PromptOutput output={prompt.output} highlight={outputMatchesQuery} />}
        {prompt.diff && <DiffBlock content={prompt.diff} />}
        {isActive(prompt.status) && !prompt.output && <TypingIndicator />}
      </div>
    </div>
  )
}
