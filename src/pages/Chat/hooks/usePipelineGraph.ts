import { useCallback, useEffect, useMemo } from 'react'
import { useNodesState, useEdgesState } from '@xyflow/react'
import type { Connection, Edge, Node, NodeMouseHandler } from '@xyflow/react'
import type { PromptFlowNode } from '../components/PipelineNode'
import { buildEdges, DEPENDENCY_EDGE_TYPE } from '../components/pipelineEdges'
import { buildAllNodes } from '../components/pipelineNodes'
import type { Prompt } from '../../../api/generated/models'
import { usePromptsControllerUpdateById } from '../../../api/generated/api'

const PROMPT_NODE_TYPE = 'promptNode'

interface Options {
  prompts: Prompt[]
  onUpdated: () => void
  onNodeClick?: (prompt: Prompt) => void
  onNodeContextMenu?: (prompt: Prompt, x: number, y: number) => void
}

function parseNodeId(value: string): number | null {
  const id = parseInt(value)
  return isNaN(id) ? null : id
}

// Ações do usuário sobre o grafo: ligar, remover dependência e clicar nos nós.
function usePipelineActions({ onUpdated, onNodeClick, onNodeContextMenu }: Omit<Options, 'prompts'>) {
  const { mutateAsync: updatePrompt } = usePromptsControllerUpdateById()

  const onConnect = useCallback(async (connection: Connection) => {
    const sourceId = parseNodeId(connection.source ?? '')
    const targetId = parseNodeId(connection.target ?? '')
    if (sourceId === null || targetId === null || targetId === sourceId) return
    await updatePrompt({ id: targetId, data: { waitForPromptId: sourceId } })
    onUpdated()
  }, [updatePrompt, onUpdated])

  const onEdgesDelete = useCallback(async (deleted: Edge[]) => {
    for (const edge of deleted.filter(e => e.type === DEPENDENCY_EDGE_TYPE)) {
      const targetId = parseNodeId(edge.target)
      if (targetId !== null) await updatePrompt({ id: targetId, data: { waitForPromptId: null } })
    }
    onUpdated()
  }, [updatePrompt, onUpdated])

  const handleNodeContextMenu: NodeMouseHandler = useCallback((e, node) => {
    e.preventDefault()
    if (node.type === PROMPT_NODE_TYPE) onNodeContextMenu?.((node as PromptFlowNode).data.prompt, e.clientX, e.clientY)
  }, [onNodeContextMenu])

  const handleNodeClick: NodeMouseHandler = useCallback((_e, node) => {
    if (node.type === PROMPT_NODE_TYPE) onNodeClick?.((node as PromptFlowNode).data.prompt)
  }, [onNodeClick])

  return { onConnect, onEdgesDelete, handleNodeContextMenu, handleNodeClick }
}

// Estado do grafo do pipeline (nós, arestas) e as ações do usuário sobre ele.
export function usePipelineGraph({ prompts, onUpdated, onNodeClick, onNodeContextMenu }: Options) {
  const { mutateAsync: updatePrompt } = usePromptsControllerUpdateById()
  const initialEdges = useMemo(() => buildEdges(prompts), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  const handleTogglePipeOutput = useCallback(async (promptId: number, value: boolean) => {
    await updatePrompt({ id: promptId, data: { useWaitResponse: value } })
    setEdges(prev => prev.map(e => e.target === String(promptId) ? { ...e, data: { ...(e.data ?? {}), pipeOutput: value } } : e))
  }, [updatePrompt, setEdges])

  const buildOpts = useMemo(() => ({ onTogglePipeOutput: handleTogglePipeOutput }), [handleTogglePipeOutput])
  const initialNodes = useMemo(() => buildAllNodes(prompts, buildOpts), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(initialNodes)

  // Reconstrói o grafo quando os prompts mudam, preservando a posição arrastada de cada nó.
  useEffect(() => {
    setNodes(prev => buildAllNodes(prompts, buildOpts).map(n => {
      const existing = prev.find(e => e.id === n.id)
      return existing ? { ...n, position: existing.position } : n
    }))
    setEdges(buildEdges(prompts))
  }, [prompts, setNodes, setEdges]) // eslint-disable-line react-hooks/exhaustive-deps

  const actions = usePipelineActions({ onUpdated, onNodeClick, onNodeContextMenu })

  return { nodes, edges, onNodesChange, onEdgesChange, ...actions }
}
