import {spawnSync} from 'child_process';

const ANTHROPIC_VERSION = '2023-06-01';
const OAUTH_BETA_FALLBACK = 'oauth-2025-04-20';
const CLIENT_TYPE = 'claude_code';

function resolveOauthBeta(): string {
  try {
    const which = spawnSync('which', ['claude'], {encoding: 'utf-8', timeout: 3000});
    const claudePath = which.stdout.trim();
    if (!claudePath) return OAUTH_BETA_FALLBACK;
    const strings = spawnSync('strings', [claudePath], {encoding: 'utf-8', timeout: 5000});
    const match = strings.stdout.match(/oauth-20[\d-]+/g);
    if (!match) return OAUTH_BETA_FALLBACK;
    const last = match[match.length - 1];
    return last.length > 0 ? last : OAUTH_BETA_FALLBACK;
  } catch {
    return OAUTH_BETA_FALLBACK;
  }
}

const OAUTH_BETA = resolveOauthBeta();

export function buildOauthHeaders(oauthToken: string): Record<string, string> {
  return {
    Authorization: `Bearer ${oauthToken}`,
    'anthropic-version': ANTHROPIC_VERSION,
    'anthropic-beta': OAUTH_BETA,
    'anthropic-client-type': CLIENT_TYPE,
  };
}
