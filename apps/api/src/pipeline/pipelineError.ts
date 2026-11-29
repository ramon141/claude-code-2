import {HttpErrors} from '@loopback/rest';
import {PlannerError} from './pipeline.types';

const GENERIC_FAILURE_MESSAGE = 'Não foi possível processar o pipeline';

// A API nunca devolve 500: qualquer falha vira 422 com a mensagem.
export function toPipelineError(error: Error): Error {
  if (error instanceof HttpErrors.HttpError) return error;
  console.error(`[pipeline] ${error.message}`);
  const message = error instanceof PlannerError ? error.message : `${GENERIC_FAILURE_MESSAGE}: ${error.message}`;
  return new HttpErrors.UnprocessableEntity(message);
}
