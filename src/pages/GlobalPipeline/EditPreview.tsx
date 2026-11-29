import { ArrowLeftRight, Link2, Pencil, Plus, Trash2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PipelineEditControllerPlan200, PipelineEditControllerPlan200ChangesItemKind } from '../../api/generated/models'
import { Button } from '../../components/ui/Button'
import {
  EDIT_APPLY_LABEL, EDIT_BACK_LABEL, EDIT_NEW_SESSION_HINT, EDIT_NO_CHANGES_MESSAGE,
  EDIT_RESUMED_HINT, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS,
} from './constants'

const CHANGE_STYLES: Record<PipelineEditControllerPlan200ChangesItemKind, { icon: LucideIcon; color: string }> = {
  add: { icon: Plus, color: 'text-green-400' },
  update: { icon: Pencil, color: 'text-claude-primary' },
  remove: { icon: Trash2, color: 'text-red-400' },
  relink: { icon: Link2, color: 'text-blue-400' },
  move: { icon: ArrowLeftRight, color: 'text-yellow-400' },
}

interface Props {
  proposal: PipelineEditControllerPlan200
  isApplying: boolean
  onApply: () => void
  onBack: () => void
}

export default function EditPreview({ proposal, isApplying, onApply, onBack }: Props) {
  return (
    <div className="p-6 space-y-4">
      <p className="text-sm text-claude-text">{proposal.summary}</p>
      <p className="text-xs text-claude-muted">{proposal.resumedSession ? EDIT_RESUMED_HINT : EDIT_NEW_SESSION_HINT}</p>
      <ul className="max-h-72 overflow-y-auto bg-claude-bg border border-claude-border rounded-lg divide-y divide-claude-border">
        {proposal.changes.length === 0 && <li className="px-3 py-2 text-sm text-claude-muted">{EDIT_NO_CHANGES_MESSAGE}</li>}
        {proposal.changes.map(({ kind, title, content }, index) => {
          const { icon: Icon, color } = CHANGE_STYLES[kind]
          return (
            <li key={index} className="px-3 py-2">
              <div className="flex items-start gap-2 text-sm text-claude-text">
                <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${color}`} />
                <span>{title}</span>
              </div>
              {content && <p className="mt-1 pl-6 text-xs text-claude-muted whitespace-pre-wrap max-h-24 overflow-y-auto">{content}</p>}
            </li>
          )
        })}
      </ul>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" size="lg" onClick={onBack} className={SECONDARY_BUTTON_CLASS}>{EDIT_BACK_LABEL}</Button>
        <Button type="button" size="lg" loading={isApplying} disabled={proposal.changes.length === 0}
          onClick={onApply} className={PRIMARY_BUTTON_CLASS}>{EDIT_APPLY_LABEL}</Button>
      </div>
    </div>
  )
}
