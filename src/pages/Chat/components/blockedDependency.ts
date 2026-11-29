import type { Prompt } from '../../../api/generated/models'

const WAITING_STATUS = 'queued'

export const BLOCKING_STATUS_LABELS = new Map<string, string>([
  ['failed', 'falhou'],
  ['cancelled', 'foi cancelado'],
])

// Sobe a cadeia de dependências: um item na fila fica preso para sempre se algum
// prompt acima dele falhou ou foi cancelado.
export function findBlocker(prompt: Prompt, promptsById: Map<number, Prompt>): Prompt | null {
  if (prompt.status !== WAITING_STATUS) return null
  const visited = new Set<number>()
  let dependencyId = prompt.waitForPromptId
  while (dependencyId != null && !visited.has(dependencyId)) {
    visited.add(dependencyId)
    const dependency = promptsById.get(dependencyId)
    if (!dependency?.status) return null
    if (BLOCKING_STATUS_LABELS.has(dependency.status)) return dependency
    if (dependency.status !== WAITING_STATUS) return null
    dependencyId = dependency.waitForPromptId
  }
  return null
}
