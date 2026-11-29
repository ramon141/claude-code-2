import {HttpErrors, SchemaObject} from '@loopback/rest';

const CONTENT_JSON = 'application/json';
const ALLOWED_EVOLUTION_PROTOCOLS = new Set(['http:', 'https:']);
const INSTANCE_NAME_MAX_LEN = 128;
const INSTANCE_NAME_REGEX = /^[a-zA-Z0-9_\-\.]{1,128}$/;

export const OK = 200;

export function validateEvolutionUrl(url: string): void {
  if (!url) return;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new HttpErrors.UnprocessableEntity('URL da Evolution inválida');
  }
  if (!ALLOWED_EVOLUTION_PROTOCOLS.has(parsed.protocol)) {
    throw new HttpErrors.UnprocessableEntity('URL da Evolution deve usar http ou https');
  }
}

export function validateInstanceName(name: string): void {
  if (!name) return;
  if (name.length > INSTANCE_NAME_MAX_LEN || !INSTANCE_NAME_REGEX.test(name)) {
    throw new HttpErrors.UnprocessableEntity('instanceName inválido: use apenas letras, números, hífens, pontos e underscores (máx 128)');
  }
}

export function okSpec(description: string, schema: SchemaObject) {
  return {description, content: {[CONTENT_JSON]: {schema}}};
}

export function jsonBody(schema: SchemaObject) {
  return {content: {[CONTENT_JSON]: {schema}}};
}
