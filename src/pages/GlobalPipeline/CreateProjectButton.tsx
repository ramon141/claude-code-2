import { useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Plus } from 'lucide-react'
import { useLoading } from '../../contexts/LoadingContext'
import { PROJECT_CREATE_MESSAGES } from '../Chat/constants/sidebar'
import { useSavedCategoryFocus } from '../Chat/hooks/useCategoryFocus'
import ProjectModal from '../Projects/components/ProjectModal'
import type { ProjectFormValues } from '../Projects/components/ProjectModal'
import { useProjects } from '../Projects/hooks/useProjects'
import { toProjectPayload } from '../Projects/utils/toProjectPayload'
import { extractErrorMessage } from '../Setup/errorMessage'
import { CREATE_PROJECT_LABEL } from './constants'

interface Props {
  onCreated: (projectId: number) => void
}

export default function CreateProjectButton({ onCreated }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const { createProject, isCreating } = useProjects()
  const { toastPromise } = useLoading()
  const focus = useSavedCategoryFocus()

  const handleConfirm = async (data: ProjectFormValues) => {
    const promise = createProject(toProjectPayload(data)).then((created) => {
      if (created.id) onCreated(created.id)
      setIsOpen(false)
      return created
    })
    toastPromise(promise, { pending: PROJECT_CREATE_MESSAGES.creating, success: PROJECT_CREATE_MESSAGES.created, error: extractErrorMessage })
  }

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 text-xs font-medium text-claude-primary hover:text-claude-primary-hover transition-colors">
        <Plus className="w-3.5 h-3.5" />
        {CREATE_PROJECT_LABEL}
      </button>
      {isOpen && createPortal(
        // O submit do portal sobe pela árvore do React e dispararia o formulário de fora.
        <div onSubmit={(e: FormEvent) => e.stopPropagation()}>
          <ProjectModal defaultCategoryId={typeof focus === 'number' ? focus : undefined}
            onConfirm={handleConfirm} onClose={() => setIsOpen(false)} isLoading={isCreating} />
        </div>,
        document.body,
      )}
    </>
  )
}
