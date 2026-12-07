export const MIN_CHAT_NAME_LENGTH = 2;
export const MAX_CHAT_NAME_LENGTH = 60;
export const PLACEHOLDER_CHAT_NAME = 'Novo chat';
const PLACEHOLDER_PATTERN = new RegExp(`^${PLACEHOLDER_CHAT_NAME}( \\d+)?$`);
// O nome vai na URL de /chat-sessions/{chatName}.
const UNSAFE_NAME_CHARS = /[\/\\?#%]+/g;
const FIRST_SUFFIX = 2;

export function sanitizeName(name: string): string {
  return name.replace(UNSAFE_NAME_CHARS, ' ').trim().substring(0, MAX_CHAT_NAME_LENGTH).trim();
}

// chatName é único no app inteiro, não só dentro do projeto.
export function uniqueName(base: string, taken: Set<string>): string {
  let candidate = base;
  for (let suffix = FIRST_SUFFIX; taken.has(candidate); suffix++) candidate = `${base} ${suffix}`;
  return candidate;
}

// Nome provisório: o chat ainda espera o título dado pelo Claude.
export function isPlaceholderName(name: string): boolean {
  return PLACEHOLDER_PATTERN.test(name);
}
