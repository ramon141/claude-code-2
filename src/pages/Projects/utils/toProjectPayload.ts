import type { ProjectFormValues } from '../components/ProjectModal'

export const toProjectPayload = (data: ProjectFormValues) => ({
  name: data.name,
  workDir: data.workDir,
  memory: data.memory ?? null,
  categoryId: data.categoryId,
})
