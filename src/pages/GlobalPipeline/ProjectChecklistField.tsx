import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useSavedCategoryFocus } from '../Chat/hooks/useCategoryFocus'
import { useProjects } from '../Projects/hooks/useProjects'
import { matchesCategoryFilter } from '../Projects/utils/categoryFilter'
import { PROJECTS_LABEL, PROJECTS_REQUIRED_MESSAGE, SECTION_TITLE_CLASS } from './constants'
import CreateProjectButton from './CreateProjectButton'
import type { GenerateFormValues } from './GeneratePipelineForm'
import ProjectChecklist from './ProjectChecklist'

interface Props {
  control: Control<GenerateFormValues>
  errorMessage?: string
}

function toggle(selected: number[], id: number): number[] {
  return selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]
}

export default function ProjectChecklistField({ control, errorMessage }: Props) {
  const { projects } = useProjects()
  const focus = useSavedCategoryFocus()

  return (
    <div>
      <Controller
        name="projectIds"
        control={control}
        rules={{ validate: (value) => value.length > 0 || PROJECTS_REQUIRED_MESSAGE }}
        render={({ field }) => (
          <>
            <div className="flex items-center justify-between mb-2">
              <span className={SECTION_TITLE_CLASS}>{PROJECTS_LABEL}</span>
              <CreateProjectButton onCreated={(id) => field.onChange([...field.value, id])} />
            </div>
            <ProjectChecklist
              // Selecionados continuam visíveis mesmo fora da categoria em foco.
              projects={projects.filter((p) => field.value.includes(p.id ?? 0) || matchesCategoryFilter(p.categoryId, focus))}
              selected={field.value}
              onToggle={(id) => field.onChange(toggle(field.value, id))}
            />
          </>
        )}
      />
      {errorMessage && <p className="text-xs text-red-400 mt-1">{errorMessage}</p>}
    </div>
  )
}
