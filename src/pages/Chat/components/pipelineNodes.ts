import type { PromptFlowNode } from './PipelineNode'
import type { ChatHeaderFlowNode } from './ChatHeaderNode'
import { groupByChat } from './pipelineEdges'
import { findBlocker } from './blockedDependency'
import type { Prompt } from '../../../api/generated/models'

const NODE_W = 260
const NODE_H = 160
const COL_W = NODE_W + 80
const ROW_GAP = 20
const HEADER_H = 50
const CHAT_COLORS = ['#D97757', '#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#00BCD4', '#E91E63', '#009688']

export type PipelineFlowNode = PromptFlowNode | ChatHeaderFlowNode

export type BuildNodesOptions = {
  onTogglePipeOutput: (promptId: number, value: boolean) => Promise<void>
}

function chatColor(index: number): string {
  return CHAT_COLORS[index % CHAT_COLORS.length] ?? CHAT_COLORS[0]!
}

function buildChatColumn(
  chatName: string,
  chatPrompts: Prompt[],
  colIdx: number,
  promptsById: Map<number, Prompt>,
  opts: BuildNodesOptions,
): PipelineFlowNode[] {
  const x = colIdx * COL_W
  const header: ChatHeaderFlowNode = {
    id: `chat-${chatName}`,
    type: 'chatHeader' as const,
    position: { x, y: 0 },
    data: { chatName, color: chatColor(colIdx) },
    draggable: false,
    selectable: false,
  }
  const promptNodes = chatPrompts.flatMap((p, rowIdx): PromptFlowNode[] => {
    if (p.id == null) return []
    return [{
      id: String(p.id),
      type: 'promptNode' as const,
      position: { x, y: HEADER_H + rowIdx * (NODE_H + ROW_GAP) },
      data: { prompt: p, blocker: findBlocker(p, promptsById), onTogglePipeOutput: opts.onTogglePipeOutput },
    }]
  })
  return [header, ...promptNodes]
}

export function buildAllNodes(prompts: Prompt[], opts: BuildNodesOptions): PipelineFlowNode[] {
  const promptsById = new Map(prompts.flatMap(p => (p.id == null ? [] : [[p.id, p] as const])))
  return [...groupByChat(prompts).entries()].flatMap(([chatName, chatPrompts], colIdx) =>
    buildChatColumn(chatName, chatPrompts, colIdx, promptsById, opts))
}
