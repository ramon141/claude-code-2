import {inject} from '@loopback/core';
import {HttpErrors, post, requestBody, response} from '@loopback/rest';
import {
  NoTranscriptionAccountError,
  TRANSCRIPTION_SERVICE,
  TranscriptionService,
} from '../services/transcription.service';
import {
  AUDIO_ENCODING,
  BYTES_PER_SAMPLE,
  MAX_AUDIO_BYTES,
  MAX_AUDIO_SECONDS,
} from '../transcription/transcription.constants';
import {OK, okSpec} from './controller.helpers';
import {audioRequestBody, transcriptionSchema} from './transcriptions.schemas';

const SECONDS_PER_MINUTE = 60;
const INVALID_AUDIO_MESSAGE = 'Áudio vazio ou em formato inválido';
const TOO_LONG_MESSAGE = `Áudio longo demais (até ${MAX_AUDIO_SECONDS / SECONDS_PER_MINUTE} min)`;

type Transcription = {text: string};

function decodeAudio(encoded: string): Buffer {
  const audio = Buffer.from(encoded, AUDIO_ENCODING);
  if (audio.length === 0 || audio.length % BYTES_PER_SAMPLE !== 0) {
    throw new HttpErrors.UnprocessableEntity(INVALID_AUDIO_MESSAGE);
  }
  if (audio.length > MAX_AUDIO_BYTES) throw new HttpErrors.PayloadTooLarge(TOO_LONG_MESSAGE);
  return audio;
}

export class TranscriptionsController {
  constructor(
    @inject(TRANSCRIPTION_SERVICE) private transcriptionService: TranscriptionService,
  ) {}

  @post('/transcriptions')
  @response(OK, okSpec('Texto reconhecido no áudio', transcriptionSchema))
  async transcribe(@requestBody(audioRequestBody) encoded: string): Promise<Transcription> {
    const audio = decodeAudio(encoded);
    try {
      return {text: await this.transcriptionService.transcribe(audio)};
    } catch (error) {
      if (error instanceof NoTranscriptionAccountError) throw new HttpErrors.UnprocessableEntity(error.message);
      throw new HttpErrors.BadGateway(`Não foi possível transcrever o áudio: ${(error as Error).message}`);
    }
  }
}
