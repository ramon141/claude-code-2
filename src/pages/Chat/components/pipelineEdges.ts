import { MarkerType } from '@xyflow/react'
import type { Edge } from '@xyflow/react'
import type { Prompt } from '../../../api/generated/models'

export const NO_CHAT_LABEL = '(sem chat)'
export const DEPENDENCY_EDGE_TYPE = 'pipeline'
export const SEQUENCE_SOURCE_HANDLE = 'sequence-out'
export const SEQUENCE_TARGET_HANDLE = 'sequence-in'

const SEQUENCE_EDGE_TYPE = 'straight'
const SEQUENCE_COLOR = '#888'

export function groupByChat(prompts: Prompt[]): Map<string, Prompt[]> {
  const map = new Map<string, Prompt[]>()
  for (const prompt of prompts) {
    const key = prompt.chatName ?? NO_CHAT_LABEL
    map.set(key, [...(map.get(key) ?? []), prompt])
  }
  return map
}

function buildDependencyEdges(prompts: Prompt[]): Edge[] {
  return prompts
    .filter((p) => p.id != null && p.waitForPromptId != null)
    .map((p) => ({
      id: `e-${p.waitForPromptId}-${p.id}`,
      type: DEPENDENCY_EDGE_TYPE,
      source: String(p.waitForPromptId),
      target: String(p.id),
      animated: p.status === 'executing',
      data: { pipeOutput: p.useWaitResponse ?? false },
    }))
}

// A fila roda um prompt por vez em cada chat. Estas linhas só mostram essa ordem:
// não são dependências salvas, por isso não podem ser selecionadas nem apagadas.
function toSequenceEdge(previous: Prompt, next: Prompt): Edge {
  return {
    id: `seq-${previous.id}-${next.id}`,
    type: SEQUENCE_EDGE_TYPE,
    source: String(previous.id),
    target: String(next.id),
    sourceHandle: SEQUENCE_SOURCE_HANDLE,
    targetHandle: SEQUENCE_TARGET_HANDLE,
    deletable: false,
    selectable: false,
    focusable: false,
    style: { stroke: SEQUENCE_COLOR, strokeWidth: 1.5, strokeDasharray: '4 4' },
    markerEnd: { type: MarkerType.ArrowClosed, color: SEQUENCE_COLOR },
  }
}

function buildSequenceEdges(prompts: Prompt[]): Edge[] {
  return [...groupByChat(prompts)]
    .filter(([chatName]) => chatName !== NO_CHAT_LABEL)
    .flatMap(([, chatPrompts]) =>
      chatPrompts.slice(1).flatMap((next, index) => {
        const previous = chatPrompts[index]
        if (!previous || next.waitForPromptId === previous.id) return []
        return [toSequenceEdge(previous, next)]
      }),
    )
}

export function buildEdges(prompts: Prompt[]): Edge[] {
  return [...buildSequenceEdges(prompts), ...buildDependencyEdges(prompts)]
}
