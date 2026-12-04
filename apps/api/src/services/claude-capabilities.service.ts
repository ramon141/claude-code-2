import {BindingKey, BindingScope, injectable} from '@loopback/core';
import {repository} from '@loopback/repository';
import {decryptValue} from '../authentication/auth.utils';
import {readConfig} from '../config/app-config';
import {queryCapabilities, type ClaudeCapabilities} from '../claudeSdk/capabilitiesQuery';
import {ClaudeCodeApiKeyRepository} from '../repositories';

const CACHE_TTL_MS = 60_000;
const NO_ACCOUNT_MESSAGE = 'Nenhuma conta do Claude Code configurada';

type CacheEntry = {capabilities: ClaudeCapabilities; storedAt: number};

export class NoClaudeAccountError extends Error {}

@injectable({scope: BindingScope.SINGLETON})
export class ClaudeCapabilitiesService {
  private cache = new Map<string, CacheEntry>();
  private inFlight = new Map<string, Promise<ClaudeCapabilities>>();

  constructor(
    @repository(ClaudeCodeApiKeyRepository) private apiKeyRepo: ClaudeCodeApiKeyRepository,
  ) {}

  // Skills, comandos, servidores MCP, agents e modelos como o Claude Code os
  // enxerga a partir da pasta informada (inclui o que vem de .claude/ do projeto).
  async get(workingDirectory: string, refresh: boolean): Promise<ClaudeCapabilities> {
    const cached = this.cache.get(workingDirectory);
    if (!refresh && cached && Date.now() - cached.storedAt < CACHE_TTL_MS) return cached.capabilities;
    const pending = this.inFlight.get(workingDirectory) ?? this.load(workingDirectory);
    this.inFlight.set(workingDirectory, pending);
    return pending.finally(() => this.inFlight.delete(workingDirectory));
  }

  private async load(workingDirectory: string): Promise<ClaudeCapabilities> {
    const account = await this.apiKeyRepo.findOne({order: ['isActive DESC']});
    if (!account) throw new NoClaudeAccountError(NO_ACCOUNT_MESSAGE);
    const capabilities = await queryCapabilities({
      claudeCommand: readConfig().claudeCommand,
      oauthToken: decryptValue(account.keyValue),
      workingDirectory,
    });
    this.cache.set(workingDirectory, {capabilities, storedAt: Date.now()});
    return capabilities;
  }
}

export const CLAUDE_CAPABILITIES_SERVICE = BindingKey.create<ClaudeCapabilitiesService>('services.ClaudeCapabilitiesService');
