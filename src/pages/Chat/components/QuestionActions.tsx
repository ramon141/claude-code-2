import { Button } from '../../../components/ui/Button'
import { SKIP_LABEL, SUBMIT_LABEL } from '../constants/questions'

interface Props {
  isSubmitting: boolean
  onSkip: () => void
}

export default function QuestionActions({ isSubmitting, onSkip }: Props) {
  return (
    <div className="sticky bottom-0 flex items-center justify-end gap-2 mt-4 pt-2 bg-claude-surface">
      <Button type="button" variant="ghost" size="sm" disabled={isSubmitting} onClick={onSkip} className="text-claude-muted hover:bg-claude-border hover:text-claude-text">
        {SKIP_LABEL}
      </Button>
      <Button type="submit" size="sm" loading={isSubmitting} className="bg-claude-primary hover:bg-claude-primary/90">{SUBMIT_LABEL}</Button>
    </div>
  )
}
