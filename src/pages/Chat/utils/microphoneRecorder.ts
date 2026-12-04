import { encodeRecording } from './pcmAudio'

const WORKLET_URL = `${import.meta.env.BASE_URL}pcm-recorder-worklet.js`
const WORKLET_NAME = 'pcm-recorder'
const AUDIO_CONSTRAINTS: MediaStreamConstraints = {
  audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
}

export interface Recording {
  /** Encerra a gravação e devolve o áudio pronto para a API. */
  stop: () => string
  /** Encerra a gravação descartando o áudio. */
  cancel: () => void
}

async function connectRecorder(context: AudioContext, stream: MediaStream, chunks: Float32Array[]): Promise<void> {
  await context.audioWorklet.addModule(WORKLET_URL)
  const node = new AudioWorkletNode(context, WORKLET_NAME)
  node.port.onmessage = (event: MessageEvent<Float32Array>) => chunks.push(event.data)
  context.createMediaStreamSource(stream).connect(node)
  // Sem ligação com a saída o navegador não processa o nó; ele só emite silêncio.
  node.connect(context.destination)
  await context.resume()
}

export async function startRecording(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia(AUDIO_CONSTRAINTS)
  const context = new AudioContext()
  const chunks: Float32Array[] = []
  const release = () => {
    stream.getTracks().forEach(track => track.stop())
    void context.close()
  }
  try {
    await connectRecorder(context, stream, chunks)
  } catch (error) {
    release()
    throw error
  }
  return {
    stop: () => {
      const audio = encodeRecording(chunks, context.sampleRate)
      release()
      return audio
    },
    cancel: release,
  }
}
