import WebSocket from 'ws';
import {BYTES_PER_SECOND, SAMPLE_RATE} from './transcription.constants';

// Mesmo reconhecimento do /voice do Claude Code. O endpoint é interno e não
// documentado: pode mudar sem aviso.
const VOICE_STREAM_URL = 'wss://api.anthropic.com/api/ws/speech_to_text/voice_stream';
const CHUNK_BYTES = BYTES_PER_SECOND;
const KEEPALIVE_MS = 8000;
// O prazo do texto final cresce com a duração do áudio.
const FINALIZE_BASE_MS = 15_000;
const FINALIZE_PER_SECOND_MS = 500;
const CONNECT_TIMEOUT_MS = 10_000;

const KEEPALIVE_MESSAGE = JSON.stringify({type: 'KeepAlive'});
const CLOSE_STREAM_MESSAGE = JSON.stringify({type: 'CloseStream'});

type ServerMessage = {type?: string; data?: string; description?: string; message?: string};

type Transcript = {committed: string; interim: string};

export class VoiceStreamError extends Error {
  constructor(message: string, readonly httpStatus: number | null = null) {
    super(message);
  }
}

function buildUrl(language: string): string {
  const params = new URLSearchParams({
    encoding: 'linear16',
    sample_rate: String(SAMPLE_RATE),
    channels: '1',
    endpointing_ms: '300',
    utterance_end_ms: '1000',
    language,
    use_conversation_engine: 'true',
  });
  return `${VOICE_STREAM_URL}?${params.toString()}`;
}

function joinText(transcript: Transcript): string {
  return [transcript.committed, transcript.interim].filter(Boolean).join(' ').trim();
}

function parseMessage(raw: string): ServerMessage {
  try {
    return JSON.parse(raw) as ServerMessage;
  } catch {
    return {};
  }
}

// Atualiza o texto acumulado; devolve a mensagem de erro, se o serviço mandou uma.
function applyMessage(transcript: Transcript, message: ServerMessage): string | null {
  if ((message.type === 'TranscriptInterim' || message.type === 'TranscriptText') && message.data) {
    transcript.interim = message.data;
  }
  if (message.type === 'TranscriptEndpoint') {
    transcript.committed = joinText(transcript);
    transcript.interim = '';
  }
  if (message.type === 'TranscriptError') return message.description ?? 'Erro na transcrição';
  if (message.type === 'error') return message.message ?? 'Erro no serviço de voz';
  return null;
}

function sendAudio(socket: WebSocket, pcm: Buffer): void {
  socket.send(KEEPALIVE_MESSAGE);
  for (let offset = 0; offset < pcm.length; offset += CHUNK_BYTES) {
    socket.send(pcm.subarray(offset, offset + CHUNK_BYTES));
  }
  socket.send(CLOSE_STREAM_MESSAGE);
}

function startTimers(socket: WebSocket, pcm: Buffer, onDeadline: () => void): () => void {
  const finalizeMs = FINALIZE_BASE_MS + (pcm.length / BYTES_PER_SECOND) * FINALIZE_PER_SECOND_MS;
  const keepAlive = setInterval(() => {
    if (socket.readyState === WebSocket.OPEN) socket.send(KEEPALIVE_MESSAGE);
  }, KEEPALIVE_MS);
  const deadline = setTimeout(onDeadline, finalizeMs);
  return () => {
    clearInterval(keepAlive);
    clearTimeout(deadline);
  };
}

function openSocket(token: string, language: string): WebSocket {
  return new WebSocket(buildUrl(language), {
    headers: {Authorization: `Bearer ${token}`, 'x-app': 'cli'},
    handshakeTimeout: CONNECT_TIMEOUT_MS,
  });
}

function listen(socket: WebSocket, pcm: Buffer, done: (error: VoiceStreamError | null, text: string) => void): void {
  const transcript: Transcript = {committed: '', interim: ''};
  let stopTimers: () => void = () => undefined;
  const finish = (error: VoiceStreamError | null) => {
    stopTimers();
    done(error, joinText(transcript));
    socket.terminate();
  };
  socket.on('open', () => {
    stopTimers = startTimers(socket, pcm, () => finish(null));
    sendAudio(socket, pcm);
  });
  socket.on('message', raw => {
    const failure = applyMessage(transcript, parseMessage(raw.toString()));
    if (failure) finish(new VoiceStreamError(failure));
  });
  socket.on('unexpected-response', (_request, res) => {
    finish(new VoiceStreamError(`O serviço de voz recusou a conexão (HTTP ${res.statusCode})`, res.statusCode ?? null));
  });
  socket.on('error', error => finish(new VoiceStreamError(`Serviço de voz: ${error.message}`)));
  socket.on('close', () => finish(null));
}

/** PCM 16 kHz mono (s16le) → texto. */
export function transcribePcm(pcm: Buffer, token: string, language: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false;
    listen(openSocket(token, language), pcm, (error, text) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve(text);
    });
  });
}
