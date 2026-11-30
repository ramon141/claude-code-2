import {BindingKey, BindingScope, injectable} from '@loopback/core';
import {repository} from '@loopback/repository';
import axios from 'axios';
import {decryptValue} from '../authentication/auth.utils';
import {buildOauthHeaders} from '../queue/anthropicHeaders';
import {ClaudeCodeApiKeyRepository} from '../repositories';

const ANTHROPIC_MODELS_URL = 'https://api.anthropic.com/v1/models';
const MODELS_PAGE_SIZE = 100;
const REQUEST_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const LABEL_PREFIX = /^Claude /;

export type ClaudeModelView = {
  id: string;
  label: string;
};

type AnthropicModelsResponse = {
  data: {id: string; display_name: string}[];
};

type ModelsCache = {
  models: ClaudeModelView[];
  fetchedAt: number;
};

@injectable({scope: BindingScope.SINGLETON})
export class ClaudeModelsService {
  private cache: ModelsCache | null = null;

  constructor(
    @repository(ClaudeCodeApiKeyRepository) private apiKeyRepo: ClaudeCodeApiKeyRepository,
  ) {}

  // Nunca lança: em caso de falha devolve o último cache ou uma lista vazia.
  async list(): Promise<ClaudeModelView[]> {
    if (this.cache && Date.now() - this.cache.fetchedAt < CACHE_TTL_MS) return this.cache.models;
    try {
      const models = await this.fetchModels();
      if (models.length > 0) this.cache = {models, fetchedAt: Date.now()};
    } catch (error) {
      console.warn(`⚠ Falha ao buscar modelos do Claude: ${(error as Error).message}`);
    }
    return this.cache?.models ?? [];
  }

  private async fetchModels(): Promise<ClaudeModelView[]> {
    const account = await this.apiKeyRepo.findOne({order: ['isActive DESC']});
    if (!account) return [];
    const response = await axios.get<AnthropicModelsResponse>(ANTHROPIC_MODELS_URL, {
      headers: buildOauthHeaders(decryptValue(account.keyValue)),
      params: {limit: MODELS_PAGE_SIZE},
      timeout: REQUEST_TIMEOUT_MS,
    });
    return response.data.data.map(model => ({
      id: model.id,
      label: model.display_name.replace(LABEL_PREFIX, ''),
    }));
  }
}

export const CLAUDE_MODELS_SERVICE = BindingKey.create<ClaudeModelsService>('services.ClaudeModelsService');
