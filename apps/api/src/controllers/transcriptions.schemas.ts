import {RequestBodyObject, SchemaObject} from '@loopback/rest';
import {AUDIO_CONTENT_TYPE} from '../transcription/transcription.constants';

export const audioRequestBody: Partial<RequestBodyObject> = {
  description: 'Áudio PCM 16 kHz, mono, 16 bits little-endian, em base64',
  required: true,
  content: {
    [AUDIO_CONTENT_TYPE]: {
      schema: {type: 'string'},
    },
  },
};

export const transcriptionSchema: SchemaObject = {
  type: 'object',
  title: 'Transcription',
  required: ['text'],
  properties: {text: {type: 'string'}},
};
