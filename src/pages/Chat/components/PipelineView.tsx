import { ReactFlow, Background, Controls, MiniMap, BackgroundVariant } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import PipelineNode from './PipelineNode'
import ChatHeaderNode from './ChatHeaderNode'
import PipelineEdge from './PipelineEdge'
import { DEPENDENCY_EDGE_TYPE } from './pipelineEdges'
import type { Prompt } from '../../../api/generated/models'
import { useTheme } from '../../../contexts/ThemeContext'
import { usePipelineGraph } from '../hooks/usePipelineGraph'

const NODE_TYPES = { promptNode: PipelineNode, chatHeader: ChatHeaderNode }
const EDGE_TYPES = { [DEPENDENCY_EDGE_TYPE]: PipelineEdge }
const FLOW_DOTS_COLOR = 'var(--flow-dots)'
const FLOW_MASK_COLOR = 'var(--flow-mask)'

interface Props {
  prompts: Prompt[]
  onUpdated: () => void
  onPaneContextMenu?: (e: React.MouseEvent | MouseEvent) => void
  onPaneClick?: () => void
  onNodeClick?: (prompt: Prompt) => void
  onNodeContextMenu?: (prompt: Prompt, x: number, y: number) => void
}

export default function PipelineView({ prompts, onUpdated, onPaneContextMenu, onPaneClick, onNodeClick, onNodeContextMenu }: Props) {
  const { resolvedTheme } = useTheme()
  const graph = usePipelineGraph({ prompts, onUpdated, onNodeClick, onNodeContextMenu })

  if (prompts.length === 0) {
    return <div className="flex-1 flex items-center justify-center text-claude-muted text-sm">Nenhum prompt para exibir.</div>
  }

  return (
    <div className="flex-1 w-full" style={{ minHeight: 0 }}>
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        onNodesChange={graph.onNodesChange}
        onEdgesChange={graph.onEdgesChange}
        onConnect={graph.onConnect}
        onEdgesDelete={graph.onEdgesDelete}
        deleteKeyCode="Delete"
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        onNodeContextMenu={graph.handleNodeContextMenu}
        onNodeClick={graph.handleNodeClick}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        colorMode={resolvedTheme}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color={FLOW_DOTS_COLOR} />
        <Controls showInteractive={false} />
        <MiniMap nodeColor="#D97757" maskColor={FLOW_MASK_COLOR} />
      </ReactFlow>
    </div>
  )
}
