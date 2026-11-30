import path from 'path';
import fs from 'fs';
import {HttpErrors} from '@loopback/rest';
import {ensureWorkingDirectory, WORKING_DIRECTORY_UNAVAILABLE_CODE} from '../queue/workingDirectory';

// Usado quando a lista da Anthropic está indisponível.
const CLAUDE_MODEL_ID_REGEX = /^claude-[a-z0-9-]{1,64}$/;

const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function validateClaudeModel(model: string | null | undefined, availableIds: string[]): void {
  if (!model) return;
  const isValid = availableIds.length > 0 ? availableIds.includes(model) : CLAUDE_MODEL_ID_REGEX.test(model);
  if (!isValid) {
    throw new HttpErrors.UnprocessableEntity(`Modelo inválido: "${model}"`);
  }
}

export function validateSessionId(sessionId: string | null | undefined): void {
  if (!sessionId) return;
  if (!SESSION_ID_REGEX.test(sessionId)) {
    throw new HttpErrors.UnprocessableEntity('sessionId inválido');
  }
}

export function validateWorkingDirectory(workingDirectory: string): void {
  if (!workingDirectory || workingDirectory.includes('\0')) {
    throw new HttpErrors.UnprocessableEntity('workingDirectory inválido');
  }
  if (!path.isAbsolute(workingDirectory)) {
    throw new HttpErrors.UnprocessableEntity('workingDirectory deve ser um caminho absoluto');
  }
  const segments = workingDirectory.replace(/\\/g, '/').split('/');
  if (segments.some(s => s === '..')) {
    throw new HttpErrors.UnprocessableEntity('Path traversal não permitido em workingDirectory');
  }
}

export function assertWorkingDirectoryAvailable(workingDirectory: string): void {
  const message = ensureWorkingDirectory(workingDirectory);
  if (!message) return;
  const error = new HttpErrors.UnprocessableEntity(message);
  error.code = WORKING_DIRECTORY_UNAVAILABLE_CODE;
  throw error;
}

export function validateFilePath(filePath: string, workingDirectory: string): void {
  if (filePath.includes('\0')) {
    throw new HttpErrors.UnprocessableEntity(`Caminho inválido: null byte em "${filePath}"`);
  }
  const segments = filePath.replace(/\\/g, '/').split('/');
  if (segments.some(s => s === '..')) {
    throw new HttpErrors.UnprocessableEntity(`Path traversal não permitido: "${filePath}"`);
  }
  const resolved = path.resolve(workingDirectory, filePath);
  if (!fs.existsSync(resolved)) {
    throw new HttpErrors.UnprocessableEntity(`Arquivo não encontrado: "${resolved}"`);
  }
}
