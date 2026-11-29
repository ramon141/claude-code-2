import { useState } from 'react'
import PipelineView from '../Chat/components/PipelineView'
import CreatePromptModal from './CreatePromptModal'
import EditPipelineModal from './EditPipelineModal'
import GeneratePipelineModal from './GeneratePipelineModal'
import PipelineContextMenu from './PipelineContextMenu'
import PipelineHeader from './PipelineHeader'
import PromptEditModal from './PromptEditModal'
import { useGlobalPipeline } from './useGlobalPipeline'
import { usePipelineContextMenu } from './usePipelineContextMenu'

type OpenModal = 'create' | 'generate' | 'edit' | null

export default function GlobalPipeline() {
  const [modal, setModal] = useState<OpenModal>(null)
  const pipeline = useGlobalPipeline()
  const openCreate = () => setModal('create')
  const openGenerate = () => setModal('generate')
  const openEdit = () => setModal('edit')
  const closeModal = () => setModal(null)
  const menu = usePipelineContextMenu({ onNewPrompt: openCreate, onGenerate: openGenerate, onEdit: openEdit, onDeleted: pipeline.reload })

  return (
    <div className="flex flex-col h-screen bg-claude-bg">
      <PipelineHeader
        showAll={pipeline.showAll} onShowAllChange={pipeline.setShowAll}
        promptCount={pipeline.prompts.length} draftCount={pipeline.draftCount}
        isExecuting={pipeline.isExecuting} onExecute={pipeline.execute}
        onGenerate={openGenerate} onEdit={openEdit} onNewPrompt={openCreate}
      />
      <div className="flex-1 min-h-0 flex">
        <PipelineView
          key={pipeline.layoutVersion}
          prompts={pipeline.prompts} onUpdated={pipeline.reload}
          onNodeClick={menu.handleNodeClick} onNodeContextMenu={menu.handleNodeContextMenu}
          onPaneClick={menu.closeContextMenu} onPaneContextMenu={menu.handlePaneContextMenu}
        />
      </div>
      {menu.contextMenu && <PipelineContextMenu {...menu.contextMenu} onClose={menu.closeContextMenu} />}
      {menu.editPrompt && <PromptEditModal prompt={menu.editPrompt} onClose={menu.closeEdit} onUpdated={pipeline.reload} />}
      {modal === 'create' && <CreatePromptModal onClose={closeModal} onCreated={pipeline.reload} />}
      {modal === 'edit' && <EditPipelineModal onClose={closeModal} onApplied={pipeline.resetLayout} />}
      {modal === 'generate' && <GeneratePipelineModal onClose={closeModal} onCreated={pipeline.reload} />}
    </div>
  )
}
