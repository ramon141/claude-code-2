export const SAMPLE_RATE = 16000;
export const BYTES_PER_SAMPLE = 2;
export const BYTES_PER_SECOND = SAMPLE_RATE * BYTES_PER_SAMPLE;
export const MAX_AUDIO_SECONDS = 300;
export const MAX_AUDIO_BYTES = MAX_AUDIO_SECONDS * BYTES_PER_SECOND;
// O áudio trafega em base64: texto puro, com limite próprio no parser.
export const MAX_AUDIO_BASE64_LENGTH = Math.ceil(MAX_AUDIO_BYTES / 3) * 4;
export const AUDIO_CONTENT_TYPE = 'text/plain';
export const AUDIO_ENCODING = 'base64';
