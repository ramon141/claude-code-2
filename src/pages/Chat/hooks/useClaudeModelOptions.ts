import { useClaudeModelsControllerList } from '../../../api/generated/api'
import type { DropdownOption } from '../../../components/ui/Dropdown'

const DEFAULT_MODEL_OPTION: DropdownOption<string> = { value: '', label: 'Modelo padrão' }
const MODELS_STALE_TIME_MS = 60 * 60 * 1000

export function useClaudeModelOptions(): DropdownOption<string>[] {
  const { data } = useClaudeModelsControllerList({ query: { staleTime: MODELS_STALE_TIME_MS } })
  const models = data ?? []
  return [DEFAULT_MODEL_OPTION, ...models.map((model) => ({ value: model.id, label: model.label }))]
}
