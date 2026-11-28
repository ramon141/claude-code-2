import { useNavigate } from 'react-router-dom'
import ProjectModal from './components/ProjectModal'
import ProjectsTable from './components/ProjectsTable'
import ProjectsHeader from './components/ProjectsHeader'
import CategoriesModal from './components/CategoriesModal'
import ProjectsToolbar from './components/ProjectsToolbar'
import { useProjectsPage } from './hooks/useProjectsPage'

export default function Projects() {
  return <ProjectsContent />
}

function ProjectsContent() {
  const navigate = useNavigate()
  const page = useProjectsPage()

  return (
    <div className="min-h-screen bg-claude-bg">
      <ProjectsHeader
        onBack={() => navigate('/')}
        onOpenCategories={() => page.setShowCategoriesModal(true)}
        onNewProject={() => page.setShowCreateModal(true)}
      />

      <div className="max-w-4xl mx-auto p-6">
        <ProjectsToolbar
          search={page.search}
          onSearchChange={page.setSearch}
          categoryFilter={page.categoryFilter}
          categories={page.categories}
          onCategoryFilterChange={page.setCategoryFilter}
        />
        <div className="bg-claude-surface rounded-xl border border-claude-border overflow-hidden">
          <ProjectsTable
            projects={page.filteredProjects}
            categoryById={page.categoryById}
            isFiltered={page.isFiltered}
            isLoading={page.isLoading}
            onEdit={page.setEditingProject}
            onDelete={(id) => page.deleteProject(id)}
            isDeleting={page.isDeleting}
          />
        </div>
      </div>

      <ProjectsModals page={page} />
    </div>
  )
}

function ProjectsModals({ page }: { page: ReturnType<typeof useProjectsPage> }) {
  return (
    <>
      {page.showCreateModal && (
        <ProjectModal onConfirm={page.handleCreate} onClose={() => page.setShowCreateModal(false)} isLoading={page.isCreating} />
      )}
      {page.showCategoriesModal && <CategoriesModal onClose={() => page.setShowCategoriesModal(false)} />}
      {page.editingProject && (
        <ProjectModal
          project={page.editingProject}
          onConfirm={page.handleUpdate}
          onClose={() => page.setEditingProject(null)}
          isLoading={page.isUpdating}
        />
      )}
    </>
  )
}
