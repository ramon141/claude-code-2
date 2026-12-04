export const PHONE_SEPARATOR = '\n'

export function parsePhoneList(raw: string): string[] {
  return raw.split(PHONE_SEPARATOR).map((p) => p.trim()).filter((p) => p.length > 0)
}
