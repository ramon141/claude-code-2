import { AUTO_NAME_HINT, AUTO_NAME_LABEL } from '../constants/renameChat'

export default function AutoNameBadge() {
  return (
    <span title={AUTO_NAME_HINT}
      className="flex-shrink-0 px-1.5 rounded-full border border-claude-primary/40 bg-claude-primary/10 text-claude-primary text-[10px] font-semibold uppercase leading-4">
      {AUTO_NAME_LABEL}
    </span>
  )
}
