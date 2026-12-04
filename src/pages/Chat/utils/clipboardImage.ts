import type React from 'react'
import { toast } from 'react-toastify'
import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'

type AttachHandler = (paths: string[]) => void

export async function openFileDialog(): Promise<string[]> {
  const result = await open({ multiple: true, directory: false })
  if (!result) return []
  return Array.isArray(result) ? result : [result]
}

async function saveClipboardImage(imageData: ArrayBuffer, mimeType: string, onAttach: AttachHandler): Promise<void> {
  try {
    const bytes = Array.from(new Uint8Array(imageData))
    const ext = mimeType.split('/')[1] || 'png'
    const fileName = `clipboard_${Date.now()}.${ext}`

    const path: string = await invoke('save_clipboard_image', { fileName, imageData: bytes })
    onAttach([path])
    toast.success('Imagem colada e anexada')
  } catch (error) {
    console.error('Erro ao salvar imagem:', JSON.stringify(error))
    toast.error('Erro ao colar imagem')
  }
}

// Imagem colada diretamente como arquivo no evento de paste. true = tratou.
async function attachFromPasteEvent(e: React.ClipboardEvent<HTMLTextAreaElement>, onAttach: AttachHandler): Promise<boolean> {
  const files = Array.from(e.clipboardData?.files ?? [])
  const image = files.find(file => file.type.startsWith('image/'))
  if (!image) return false
  e.preventDefault()
  await saveClipboardImage(await image.arrayBuffer(), image.type, onAttach)
  return true
}

// Imagem disponível apenas pela API de área de transferência. true = tratou.
async function attachFromClipboardApi(e: React.ClipboardEvent<HTMLTextAreaElement>, onAttach: AttachHandler): Promise<boolean> {
  try {
    for (const item of await navigator.clipboard.read()) {
      const imageType = item.types.find(t => t.startsWith('image/'))
      if (!imageType) continue
      e.preventDefault()
      const blob = await item.getType(imageType)
      await saveClipboardImage(await blob.arrayBuffer(), imageType, onAttach)
      return true
    }
  } catch (error) {
    console.error('Erro ao ler clipboard:', JSON.stringify(error))
  }
  return false
}

export async function attachPastedImage(e: React.ClipboardEvent<HTMLTextAreaElement>, onAttach: AttachHandler): Promise<void> {
  if (await attachFromPasteEvent(e, onAttach)) return
  await attachFromClipboardApi(e, onAttach)
}
