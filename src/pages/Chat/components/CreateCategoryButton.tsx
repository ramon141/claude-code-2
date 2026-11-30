import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import CreateCategoryModal from '../../Projects/components/CreateCategoryModal'
import { CREATE_CATEGORY_LABEL } from '../constants/sidebar'

export default function CreateCategoryButton() {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="w-full h-9 mt-2 text-xs border border-dashed border-claude-border text-claude-muted hover:bg-overlay/6 hover:text-claude-text"
      >
        <Plus className="w-3.5 h-3.5" />
        {CREATE_CATEGORY_LABEL}
      </Button>
      {isOpen && createPortal(<CreateCategoryModal onCreated={close} onClose={close} />, document.body)}
    </>
  )
}
