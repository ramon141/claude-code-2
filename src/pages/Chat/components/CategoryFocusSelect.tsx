import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import type { ProjectCategory } from '../../../api/generated/models'
import CategoryFilterSelect from '../../Projects/components/CategoryFilterSelect'
import type { CategoryFilter } from '../../Projects/constants/categories'
import { saveFocus } from '../hooks/useCategoryFocus'
import type { CategoryFocusValues } from '../hooks/useCategoryFocus'

interface Props {
  control: Control<CategoryFocusValues>
  focus: CategoryFilter
  categories: ProjectCategory[]
}

export default function CategoryFocusSelect({ control, focus, categories }: Props) {
  return (
    <Controller
      name="category"
      control={control}
      render={({ field }) => (
        <CategoryFilterSelect
          value={focus}
          categories={categories}
          className="w-full"
          onChange={(value) => {
            saveFocus(value)
            field.onChange(value)
          }}
        />
      )}
    />
  )
}
