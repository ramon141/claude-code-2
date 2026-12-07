import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil } from 'lucide-react'
import { cn } from '../../../lib/utils'
import RenameChatModal from './RenameChatModal'
import { RENAME_CHAT_TITLE } from '../constants/renameChat'

interface Props {
  chatName: string
  className?: string
}

export default function RenameChatButton({ chatName, className }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={e => { e.stopPropagation(); setIsOpen(true) }} title={RENAME_CHAT_TITLE}
        className={cn('p-1 rounded-md text-claude-muted hover:text-claude-text transition-all flex-shrink-0', className)}>
        <Pencil className="w-3.5 h-3.5" />
      </button>
      {isOpen && createPortal(<RenameChatModal chatName={chatName} onClose={() => setIsOpen(false)} />, document.body)}
    </>
  )
}
