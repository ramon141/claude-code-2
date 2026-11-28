import { useMemo, useState } from 'react'
import type { Project } from '../../../api/generated/models'
import type { ProjectFormValues } from '../components/ProjectModal'
import { useProjects } from './useProjects'
import { useProjectCategories } from './useProjectCategories'
import { matchesCategoryFilter, matchesNameSearch } from '../utils/categoryFilter'
import { toProjectPayload } from '../utils/toProjectPayload'
import { CATEGORY_FILTER_ALL } from '../constants/categories'
import type { CategoryFilter } from '../constants/categories'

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
    await projectsApi.createProject(toProjectPayload(data))
    setShowCreateModal(false)
  }

  const handleUpdate = async (data: ProjectFormValues) => {
    if (!editingProject?.id) return
    await projectsApi.updateProject(editingProject.id, toProjectPayload(data))
    setEditingProject(null)
  }

  return {
    ...projectsApi, categories, categoryById, filteredProjects,
    editingProject, setEditingProject, showCreateModal, setShowCreateModal,
    showCategoriesModal, setShowCategoriesModal, categoryFilter, setCategoryFilter, search, setSearch, isFiltered,
    handleCreate, handleUpdate,
  }
}
