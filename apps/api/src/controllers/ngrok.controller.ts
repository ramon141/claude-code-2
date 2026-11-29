import {HttpErrors, get, post, requestBody, response} from '@loopback/rest';
import {encryptValue} from '../authentication/auth.utils';
import {ensureWebhookSecret, readConfig, writeConfig} from '../config/app-config';
import {registerEvolutionWebhook} from '../config/evolution-webhook';
import {getTunnelUrl, startTunnel, stopTunnel} from '../services/ngrok-tunnel';
import {OK, jsonBody, okSpec, validateEvolutionUrl, validateInstanceName} from './controller.helpers';
import {
  NgrokToggleBody,
  NgrokUrlResult,
  NgrokWebhookBody,
  NgrokWebhookResult,
  ngrokToggleSchema,
  ngrokUrlResultSchema,
  ngrokWebhookResultSchema,
  ngrokWebhookSchema,
} from './ngrok.schemas';
import {successResultSchema} from './setup.schemas';

const WEBHOOK_PATH = '/webhook/evolution';
const TUNNEL_INACTIVE_MESSAGE = 'ngrok não está ativo. Ative o túnel nas configurações.';

export class NgrokController {
  @post('/setup/ngrok')
  @response(OK, okSpec('Túnel ngrok atualizado', successResultSchema))
  async toggle(
    @requestBody(jsonBody(ngrokToggleSchema)) body: NgrokToggleBody,
  ): Promise<{success: boolean}> {
    const ngrokDomain = body.domain?.trim() ?? '';
    const provided = body.authToken?.trim();
    try {
      // O authtoken só é persistido criptografado, como os tokens do Claude.
      const ngrokAuthToken = provided ? encryptValue(provided) : readConfig().ngrokAuthToken;
      if (body.enabled) await startTunnel({encryptedAuthToken: ngrokAuthToken, domain: ngrokDomain});
      else await stopTunnel();
      writeConfig({ngrokEnabled: body.enabled, ngrokDomain, ngrokAuthToken});
    } catch (error) {
      throw new HttpErrors.BadRequest((error as Error).message);
    }
    return {success: true};
  }

  @get('/setup/ngrok/url')
  @response(OK, okSpec('URL pública do túnel ngrok', ngrokUrlResultSchema))
  url(): NgrokUrlResult {
    return {url: getTunnelUrl()};
  }

  @post('/setup/webhook/ngrok')
  @response(OK, okSpec('Webhook ngrok gerado e registrado', ngrokWebhookResultSchema))
  async generateWebhook(
    @requestBody(jsonBody(ngrokWebhookSchema)) body: NgrokWebhookBody,
  ): Promise<NgrokWebhookResult> {
    validateEvolutionUrl(body.url);
    validateInstanceName(body.instanceName);
    const publicUrl = getTunnelUrl();
    if (!publicUrl) throw new HttpErrors.BadRequest(TUNNEL_INACTIVE_MESSAGE);
    const secret = ensureWebhookSecret();
    const webhookUrl = `${publicUrl}${WEBHOOK_PATH}?token=${encodeURIComponent(secret)}`;

    const result = await registerEvolutionWebhook({
      baseUrl: body.url,
      token: body.token,
      instanceName: body.instanceName,
      webhookUrl,
    });
    if (!result.ok) {
      throw new HttpErrors.BadRequest(`Falha ao registrar webhook: ${result.error ?? 'erro desconhecido'}`);
    }
    return {webhookUrl};
  }
}
