import { useMemo, useState } from 'react'
import type { Project } from '../../../api/generated/models'
import type { ProjectFormValues } from '../components/ProjectModal'
import { useProjects } from './useProjects'
import { useProjectCategories } from './useProjectCategories'
import { matchesCategoryFilter, matchesNameSearch } from '../utils/categoryFilter'
import { CATEGORY_FILTER_ALL } from '../constants/categories'
import type { CategoryFilter } from '../constants/categories'

const toPayload = (data: ProjectFormValues) => ({
  name: data.name,
  workDir: data.workDir,
  memory: data.memory ?? null,
  categoryId: data.categoryId,
})

export function useProjectsPage() {
  const projectsApi = useProjects()
  const { categories, categoryById } = useProjectCategories()
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showCategoriesModal, setShowCategoriesModal] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(CATEGORY_FILTER_ALL)
  const [search, setSearch] = useState('')

  const filteredProjects = useMemo(
    () => projectsApi.projects.filter(
      (p) => matchesCategoryFilter(p.categoryId, categoryFilter) && matchesNameSearch(p.name, search),
    ),
    [projectsApi.projects, categoryFilter, search],
  )

  const isFiltered = search.trim() !== '' || categoryFilter !== CATEGORY_FILTER_ALL

  const handleCreate = async (data: ProjectFormValues) => {
    await projectsApi.createProject(toPayload(data))
    setShowCreateModal(false)
  }

  const handleUpdate = async (data: ProjectFormValues) => {
    if (!editingProject?.id) return
    await projectsApi.updateProject(editingProject.id, toPayload(data))
    setEditingProject(null)
  }

  return {
    ...projectsApi, categories, categoryById, filteredProjects,
    editingProject, setEditingProject, showCreateModal, setShowCreateModal,
    showCategoriesModal, setShowCategoriesModal, categoryFilter, setCategoryFilter, search, setSearch, isFiltered,
    handleCreate, handleUpdate,
  }
}
