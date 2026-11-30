import { isTauri } from '@tauri-apps/api/core'
import { FolderOpen } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { pickFolder } from '../lib/pickFolder'

interface Props {
  registration: UseFormRegisterReturn
  onSelect: (folder: string) => void
  error?: string | undefined
}

const inputClass =
  'w-full h-10 px-3 bg-claude-bg border border-claude-border rounded-lg text-claude-text text-sm outline-none ' +
  'focus:border-claude-primary focus:ring-2 focus:ring-claude-primary/20 placeholder:text-claude-muted transition-all'

export default function WorkDirField({ registration, onSelect, error }: Props) {
  const handleBrowse = async () => {
    const folder = await pickFolder()
    if (folder) onSelect(folder)
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-claude-muted uppercase tracking-wider mb-2">Diretório de trabalho</label>
      <div className="flex gap-2">
        <input type="text" placeholder="ex: /home/user/project" {...registration} className={inputClass} />
        {isTauri() && (
          <button
            type="button"
            onClick={() => void handleBrowse()}
            title="Selecionar pasta"
            className="shrink-0 h-10 px-3 flex items-center gap-2 border border-claude-border text-claude-muted hover:text-claude-text hover:border-claude-primary rounded-lg text-sm transition-colors"
          >
            <FolderOpen className="w-4 h-4" />
            Procurar
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  )
}
