import {BindingKey, BindingScope, injectable} from '@loopback/core';
import {repository} from '@loopback/repository';
import {decryptValue} from '../authentication/auth.utils';
import {ClaudeCodeApiKeyRepository} from '../repositories';
import {readLocalAccessToken} from '../transcription/localCredentials';
import {transcribePcm, VoiceStreamError} from '../transcription/voiceStream';

const LANGUAGE = 'pt';
const REFUSED_TOKEN_STATUSES = [401, 403];
const NO_ACCOUNT_MESSAGE =
  'Sem login do Claude válido para transcrever. Rode o "claude" no terminal para renovar o login.';

export class NoTranscriptionAccountError extends Error {}

function isRefusedToken(error: Error): boolean {
  if (!(error instanceof VoiceStreamError) || error.httpStatus === null) return false;
  return REFUSED_TOKEN_STATUSES.includes(error.httpStatus);
}

@injectable({scope: BindingScope.SINGLETON})
export class TranscriptionService {
  constructor(
    @repository(ClaudeCodeApiKeyRepository) private apiKeyRepo: ClaudeCodeApiKeyRepository,
  ) {}

  // Tenta o login local e depois as contas cadastradas, pulando as recusadas.
  async transcribe(pcm: Buffer): Promise<string> {
    let refusal: Error = new NoTranscriptionAccountError(NO_ACCOUNT_MESSAGE);
    for (const token of await this.accessTokens()) {
      try {
        return await transcribePcm(pcm, token, LANGUAGE);
      } catch (error) {
        if (!isRefusedToken(error as Error)) throw error;
        refusal = error as Error;
      }
    }
    throw refusal;
  }

  private async accessTokens(): Promise<string[]> {
    const accounts = await this.apiKeyRepo.find({order: ['isActive DESC']});
    const stored = accounts.map(account => decryptValue(account.keyValue));
    const local = readLocalAccessToken();
    return local ? [local, ...stored] : stored;
  }
}

export const TRANSCRIPTION_SERVICE = BindingKey.create<TranscriptionService>('services.TranscriptionService');
