import {inject} from '@loopback/core';
import {HttpErrors, get, param, response} from '@loopback/rest';
import fs from 'fs';
import path from 'path';
import type {ClaudeCapabilities} from '../claudeSdk/capabilitiesQuery';
import {
  CLAUDE_CAPABILITIES_SERVICE,
  ClaudeCapabilitiesService,
  NoClaudeAccountError,
} from '../services/claude-capabilities.service';
import {OK, okSpec} from './controller.helpers';
import {claudeCapabilitiesSchema} from './claude-capabilities.schemas';

const INVALID_DIRECTORY_MESSAGE = 'A pasta informada não existe ou não é um diretório';

function resolveDirectory(workingDirectory: string): string {
  const resolved = path.resolve(workingDirectory);
  const isDirectory = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory();
  if (!isDirectory) throw new HttpErrors.UnprocessableEntity(INVALID_DIRECTORY_MESSAGE);
  return resolved;
}

export class ClaudeCapabilitiesController {
  constructor(
    @inject(CLAUDE_CAPABILITIES_SERVICE) private capabilitiesService: ClaudeCapabilitiesService,
  ) {}

  @get('/claude/capabilities')
  @response(OK, okSpec('Skills, comandos, servidores MCP, agents e modelos disponíveis na pasta', claudeCapabilitiesSchema))
  async capabilities(
    @param.query.string('workingDirectory', {required: true}) workingDirectory: string,
    @param.query.boolean('refresh') refresh?: boolean,
  ): Promise<ClaudeCapabilities> {
    const directory = resolveDirectory(workingDirectory);
    try {
      return await this.capabilitiesService.get(directory, refresh === true);
    } catch (error) {
      if (error instanceof NoClaudeAccountError) throw new HttpErrors.UnprocessableEntity(error.message);
      throw new HttpErrors.BadGateway(`Não foi possível consultar o Claude Code: ${(error as Error).message}`);
    }
  }
}
