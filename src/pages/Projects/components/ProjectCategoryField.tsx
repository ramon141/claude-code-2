import { useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { Plus } from 'lucide-react'
import type { ProjectCategory } from '../../../api/generated/models'
import { useProjectCategories } from '../hooks/useProjectCategories'
import { CATEGORY_PLACEHOLDER } from '../constants/categories'
import CreateCategoryModal from './CreateCategoryModal'
import type { ProjectFormValues } from './ProjectModal'

const LABEL_CLASS = 'block text-xs font-semibold text-claude-muted uppercase tracking-wider'

interface Props {
  control: Control<ProjectFormValues>
  error?: string
  selectClass: string
}

function FieldHeader({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <label className={LABEL_CLASS}>Categoria</label>
      <button
        type="button"
        onClick={onCreate}
        className="flex items-center gap-1 text-xs font-medium text-claude-primary hover:text-claude-primary-hover transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Criar categoria
      </button>
    </div>
  )
}

interface SelectProps {
  value: number | undefined
  onChange: (value: number) => void
  onBlur: () => void
  categories: ProjectCategory[]
  className: string
}

function CategorySelect({ value, onChange, onBlur, categories, className }: SelectProps) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(Number(e.target.value))}
      onBlur={onBlur}
      className={`${className} appearance-none cursor-pointer`}
    >
      <option value="" disabled>{CATEGORY_PLACEHOLDER}</option>
      {categories.map((category) => (
        <option key={category.id} value={category.id}>{category.name}</option>
      ))}
    </select>
  )
}

export default function ProjectCategoryField({ control, selectClass, error }: Props) {
  const { categories } = useProjectCategories()
  const [showCreate, setShowCreate] = useState(false)

  return (
    <Controller
      name="categoryId"
      control={control}
      render={({ field }) => (
        <div>
          <FieldHeader onCreate={() => setShowCreate(true)} />
          <CategorySelect
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            categories={categories}
            className={selectClass}
          />
          {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
          {showCreate && createPortal(
            <div onSubmit={(e: FormEvent) => e.stopPropagation()}>
              <CreateCategoryModal
                onClose={() => setShowCreate(false)}
                onCreated={(created: ProjectCategory) => {
                  if (created.id !== undefined) field.onChange(created.id)
                  setShowCreate(false)
                }}
              />
            </div>,
            document.body,
          )}
        </div>
      )}
    />
  )
}
