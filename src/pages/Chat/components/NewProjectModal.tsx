import ProjectModal from '../../Projects/components/ProjectModal'
import type { ProjectFormValues } from '../../Projects/components/ProjectModal'
import { useProjects } from '../../Projects/hooks/useProjects'
import { toProjectPayload } from '../../Projects/utils/toProjectPayload'
import { useLoading } from '../../../contexts/LoadingContext'
import { extractErrorMessage } from '../../Setup/errorMessage'
import { PROJECT_CREATE_MESSAGES } from '../constants/sidebar'

interface Props {
  defaultCategoryId?: number
  onClose: () => void
}

export default function NewProjectModal({ defaultCategoryId, onClose }: Props) {
  const { createProject, isCreating } = useProjects()
  const { toastPromise } = useLoading()

  const handleConfirm = async (data: ProjectFormValues) => {
    const promise = createProject(toProjectPayload(data)).then((created) => {
      onClose()
      return created
    })
    toastPromise(promise, {
      pending: PROJECT_CREATE_MESSAGES.creating,
      success: PROJECT_CREATE_MESSAGES.created,
      error: extractErrorMessage,
    })
  }

  return (
    <ProjectModal defaultCategoryId={defaultCategoryId} onConfirm={handleConfirm} onClose={onClose} isLoading={isCreating} />
  )
}
