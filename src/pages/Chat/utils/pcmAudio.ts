// Converte as amostras do microfone para o formato da API: PCM 16 kHz, mono, 16 bits, em base64.
const TARGET_SAMPLE_RATE = 16000
const BYTES_PER_SAMPLE = 2
const NEGATIVE_SCALE = 0x8000
const POSITIVE_SCALE = 0x7fff
const BINARY_CHUNK = 0x8000

function mergeChunks(chunks: Float32Array[]): Float32Array {
  const merged = new Float32Array(chunks.reduce((total, chunk) => total + chunk.length, 0))
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.length
  }
  return merged
}

function averageWindow(samples: Float32Array, start: number, end: number): number {
  let sum = 0
  for (let index = start; index < end; index++) sum += samples[index] ?? 0
  return sum / Math.max(1, end - start)
}

// Reamostra pela média de cada janela e converte para little-endian.
function toPcm16(samples: Float32Array, sourceRate: number): Uint8Array {
  const ratio = sourceRate / TARGET_SAMPLE_RATE
  const length = Math.floor(samples.length / ratio)
  const view = new DataView(new ArrayBuffer(length * BYTES_PER_SAMPLE))
  for (let index = 0; index < length; index++) {
    const end = Math.min(samples.length, Math.floor((index + 1) * ratio))
    const value = Math.max(-1, Math.min(1, averageWindow(samples, Math.floor(index * ratio), end)))
    view.setInt16(index * BYTES_PER_SAMPLE, value * (value < 0 ? NEGATIVE_SCALE : POSITIVE_SCALE), true)
  }
  return new Uint8Array(view.buffer)
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += BINARY_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + BINARY_CHUNK))
  }
  return btoa(binary)
}

export function encodeRecording(chunks: Float32Array[], sourceRate: number): string {
  return toBase64(toPcm16(mergeChunks(chunks), sourceRate))
}
