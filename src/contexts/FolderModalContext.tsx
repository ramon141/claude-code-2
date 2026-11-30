import { createContext, useCallback, useContext, useState } from 'react'
import FolderModal from '../components/FolderModal'
import type { BaseComponentProps } from '../types'

interface FolderRequest {
  message: string
  directory: string
}

interface PendingRequest extends FolderRequest {
  resolve: (folder: string | null) => void
}

type RequestFolder = (request: FolderRequest) => Promise<string | null>

const FolderModalContext = createContext<RequestFolder | undefined>(undefined)

export function FolderModalProvider({ children }: BaseComponentProps) {
  const [pending, setPending] = useState<PendingRequest | null>(null)

  const requestFolder = useCallback<RequestFolder>(
    (request) => new Promise((resolve) => {
      setPending((previous) => {
        previous?.resolve(null)
        return { ...request, resolve }
      })
    }),
    [],
  )

  const finish = (folder: string | null) => {
    pending?.resolve(folder)
    setPending(null)
  }

  return (
    <FolderModalContext.Provider value={requestFolder}>
      {children}
      {pending && (
        <FolderModal message={pending.message} directory={pending.directory} onConfirm={finish} onClose={() => finish(null)} />
      )}
    </FolderModalContext.Provider>
  )
}

export function useFolderModal(): RequestFolder {
  const context = useContext(FolderModalContext)
  if (!context) throw new Error('useFolderModal deve ser usado dentro de FolderModalProvider')
  return context
}
