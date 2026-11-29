import { useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Controller } from 'react-hook-form'
import type { Control, FieldError } from 'react-hook-form'
import { Plus } from 'lucide-react'
import type { Project } from '../../../api/generated/models'
import { useProjects } from '../../Projects/hooks/useProjects'
import ProjectModal from '../../Projects/components/ProjectModal'
import type { ProjectFormValues } from '../../Projects/components/ProjectModal'
import { toProjectPayload } from '../../Projects/utils/toProjectPayload'
import { matchesCategoryFilter } from '../../Projects/utils/categoryFilter'
import { useSavedCategoryFocus } from '../hooks/useCategoryFocus'

const SELECT_CLASS =
  'w-full h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 transition-all appearance-none cursor-pointer'

const LABEL_CLASS = 'block text-xs font-semibold text-claude-muted uppercase tracking-wider'

type ProjectFieldValues = { chatName: string; projectId: number; sessionId?: string | null }

interface Props {
  control: Control<ProjectFieldValues>
  projects: Project[]
  error?: FieldError
  onProjectCreated: (projectId: number) => void
}

function ProjectSelect({ control, projects }: Pick<Props, 'control' | 'projects'>) {
  const focus = useSavedCategoryFocus()

  return (
    <Controller
      name="projectId"
      control={control}
      render={({ field }) => (
        <select
          {...field}
          value={field.value ?? ''}
          onChange={(e) => field.onChange(Number(e.target.value))}
          className={SELECT_CLASS}
        >
          <option value="" disabled>Selecione um projeto</option>
          {projects
            .filter((project) => project.id === field.value || matchesCategoryFilter(project.categoryId, focus))
            .map((project) => (
              <option key={project.id} value={project.id}>
                {project.name} — {project.workDir}
              </option>
            ))}
        </select>
      )}
    />
  )
}

export default function ProjectSelectField({ control, projects, error, onProjectCreated }: Props) {
  const [showProjectModal, setShowProjectModal] = useState(false)
  const { createProject, isCreating } = useProjects()

  const handleCreateProject = async (data: ProjectFormValues) => {
    const created = await createProject(toProjectPayload(data))
    setShowProjectModal(false)
    if (created.id) onProjectCreated(created.id)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className={LABEL_CLASS}>Projeto</label>
        <button
          type="button"
          onClick={() => setShowProjectModal(true)}
          className="flex items-center gap-1 text-xs font-medium text-claude-primary hover:text-claude-primary-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Criar projeto
        </button>
      </div>
      <ProjectSelect control={control} projects={projects} />
      {error && <p className="text-xs text-red-400 mt-1">{error.message}</p>}
      {showProjectModal && createPortal(
        <div onSubmit={(e: FormEvent) => e.stopPropagation()}>
          <ProjectModal
            onConfirm={handleCreateProject}
            onClose={() => setShowProjectModal(false)}
            isLoading={isCreating}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}
