import { X } from 'lucide-react'

function FileChip({ path, onRemove }: { path: string; onRemove: () => void }) {
  const name = path.split('/').pop() ?? path
  return (
    <div className="flex items-center gap-1 bg-claude-surface border border-claude-border rounded-lg px-2 py-1 text-xs text-claude-text max-w-[180px]">
      <span className="truncate" title={path}>{name}</span>
      <button type="button" onClick={onRemove} className="flex-shrink-0 text-claude-muted hover:text-claude-text transition-colors">
        <X className="w-3 h-3" />
      </button>
    </div>
  )
}

interface Props {
  files: string[]
  onRemove: (path: string) => void
}

export default function AttachedFiles({ files, onRemove }: Props) {
  if (files.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1.5 mb-2">
      {files.map(path => <FileChip key={path} path={path} onRemove={() => onRemove(path)} />)}
    </div>
  )
}
