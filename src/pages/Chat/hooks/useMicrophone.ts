import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { startRecording, type Recording } from '../utils/microphoneRecorder'

const MAX_SECONDS = 300
const TICK_MS = 1000
const MICROPHONE_ERROR = 'Não foi possível acessar o microfone. Verifique a permissão e o dispositivo de áudio.'

export type MicrophoneStatus = 'idle' | 'starting' | 'recording'

// Ciclo de vida da gravação; ao atingir o limite, entrega o áudio sozinho.
export function useMicrophone(onAudio: (audio: string) => void) {
  const [status, setStatus] = useState<MicrophoneStatus>('idle')
  const [seconds, setSeconds] = useState(0)
  const recording = useRef<Recording | null>(null)
  const mounted = useRef(true)

  const finish = (keep: boolean) => {
    const current = recording.current
    if (!current) return
    recording.current = null
    setStatus('idle')
    if (keep) onAudio(current.stop())
    else current.cancel()
  }

  const start = async () => {
    setStatus('starting')
    try {
      const created = await startRecording()
      if (!mounted.current) return created.cancel()
      recording.current = created
      setSeconds(0)
      setStatus('recording')
    } catch {
      setStatus('idle')
      toast.error(MICROPHONE_ERROR)
    }
  }

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      recording.current?.cancel()
    }
  }, [])

  useEffect(() => {
    if (status !== 'recording') return
    const timer = setInterval(() => setSeconds(value => value + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status === 'recording' && seconds >= MAX_SECONDS) finish(true)
  }, [status, seconds])

  return { status, seconds, start, stop: () => finish(true), cancel: () => finish(false) }
}
