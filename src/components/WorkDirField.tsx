import { useState } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { FolderOpen } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { pickFolder } from '../lib/pickFolder'
import { extractDroppedPaths } from '../lib/dropPaths'

interface Props {
  registration: UseFormRegisterReturn
  onSelect: (folder: string) => void
  error?: string | undefined
}

const TRAILING_SLASHES = /\/+$/
const dragActiveClass = ' border-claude-primary ring-2 ring-claude-primary/20'

const inputClass =
  'w-full h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

// Arrastar uma pasta sobre o campo preenche o diretório (usa a primeira).
function useFolderDrop(onSelect: (folder: string) => void) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    const next = e.relatedTarget
    if (next instanceof Node && e.currentTarget.contains(next)) return
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const [first] = extractDroppedPaths(e.dataTransfer)
    if (first) onSelect(first.replace(TRAILING_SLASHES, '') || first)
  }

  return { isDragging, handleDragOver, handleDragLeave, handleDrop }
}

function BrowseButton({ onPick }: { onPick: (folder: string) => void }) {
  const handleBrowse = async () => {
    const folder = await pickFolder()
    if (folder) onPick(folder)
  }

  return (
    <button
      type="button"
      onClick={() => void handleBrowse()}
      title="Selecionar pasta"
      className="shrink-0 h-10 px-3 flex items-center gap-2 border border-claude-border text-claude-muted hover:text-claude-text hover:border-claude-primary rounded-lg text-sm transition-colors"
    >
      <FolderOpen className="w-4 h-4" />
      Procurar
    </button>
  )
}

export default function WorkDirField({ registration, onSelect, error }: Props) {
  const drop = useFolderDrop(onSelect)

  return (
    <div>
      <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Diretório de trabalho</label>
      <div className="flex gap-2" onDragOver={drop.handleDragOver} onDragLeave={drop.handleDragLeave} onDrop={drop.handleDrop}>
        <input type="text" placeholder="ex: /home/user/project" {...registration} className={inputClass + (drop.isDragging ? dragActiveClass : '')} />
        {isTauri() && <BrowseButton onPick={onSelect} />}
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  )
}
