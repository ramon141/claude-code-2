import type {Listener} from '@ngrok/ngrok';
import {decryptValue} from '../authentication/auth.utils';

const TUNNEL_PORT = 7300;
const REDACTED = '[oculto]';
const UNKNOWN_FAILURE = 'falha desconhecida';
export const NGROK_TOKEN_MISSING_MESSAGE =
  'Informe o authtoken do ngrok para ativar o túnel.';
const TUNNEL_FAILURE_PREFIX = 'Não foi possível abrir o túnel ngrok';

let listener: Listener | null = null;

export type TunnelOptions = {encryptedAuthToken: string; domain: string};

export function getTunnelUrl(): string | null {
  return listener?.url() ?? null;
}

export async function stopTunnel(): Promise<void> {
  const current = listener;
  listener = null;
  await current?.close();
}

// A mensagem do ngrok pode repetir o authtoken recebido: nunca a repasse crua.
function describeFailure(error: Error, authtoken: string): string {
  const detail = (error.message || UNKNOWN_FAILURE).split(authtoken).join(REDACTED);
  return `${TUNNEL_FAILURE_PREFIX}: ${detail}`;
}

export async function startTunnel({encryptedAuthToken, domain}: TunnelOptions): Promise<void> {
  if (!encryptedAuthToken) throw new Error(NGROK_TOKEN_MISSING_MESSAGE);
  const authtoken = decryptValue(encryptedAuthToken);
  try {
    await stopTunnel();
    // Import tardio: se o binário nativo não carregar, a API continua de pé.
    const ngrok = await import('@ngrok/ngrok');
    listener = await ngrok.forward({addr: TUNNEL_PORT, authtoken, domain: domain || undefined});
  } catch (error) {
    throw new Error(describeFailure(error as Error, authtoken));
  }
}
