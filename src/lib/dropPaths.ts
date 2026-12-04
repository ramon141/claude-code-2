const MIME_URI_LIST = 'text/uri-list'
const MIME_PLAIN = 'text/plain'
const MIME_HTML = 'text/html'
const HTML_PARSE_TYPE = 'text/html'
const ANCHOR_SELECTOR = 'a'
const HREF_ATTRIBUTE = 'href'
const MIME_CODE_FILES = 'codefiles'
const MIME_RESOURCE_URLS = 'resourceurls'
const FILE_PROTOCOL = 'file:'
const WINDOWS_DRIVE_PATH = /^\/[A-Za-z]:\//

function fileUriToPath(uri: string): string | null {
  try {
    const url = new URL(uri.trim())
    if (url.protocol !== FILE_PROTOCOL) return null
    const path = decodeURIComponent(url.pathname)
    return WINDOWS_DRIVE_PATH.test(path) ? path.slice(1) : path
  } catch {
    return null
  }
}

type JsonScalar = string | number | boolean | null

function parseStringArray(raw: string): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as JsonScalar[] | JsonScalar
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function parseUriLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith('#'))
    .map(fileUriToPath)
    .filter((path): path is string => path !== null)
}

function parseHtmlUris(raw: string): string[] {
  if (!raw) return []
  const doc = new DOMParser().parseFromString(raw, HTML_PARSE_TYPE)
  const candidates = [...doc.querySelectorAll(ANCHOR_SELECTOR)].flatMap((anchor) => [
    anchor.getAttribute(HREF_ATTRIBUTE) ?? '',
    anchor.textContent ?? '',
  ])
  return parseUriLines(candidates.join('\n'))
}

export function extractDroppedPaths(data: DataTransfer): string[] {
  const codeFiles = parseStringArray(data.getData(MIME_CODE_FILES))
  const resourceUrls = parseStringArray(data.getData(MIME_RESOURCE_URLS))
    .map(fileUriToPath)
    .filter((path): path is string => path !== null)
  const uriList = parseUriLines(data.getData(MIME_URI_LIST))
  const plain = parseUriLines(data.getData(MIME_PLAIN))
  const html = parseHtmlUris(data.getData(MIME_HTML))
  return [...new Set([...codeFiles, ...resourceUrls, ...uriList, ...plain, ...html])]
}
