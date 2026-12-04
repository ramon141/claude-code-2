// Empacota o Claude Agent SDK (ESM puro) em um único arquivo CommonJS.
//
// A API é CommonJS e roda empacotada com `pkg` (Node 20.18), onde nem `require()`
// de ESM nem `import()` dinâmico funcionam. Com o bundle, `require()` simples
// resolve o SDK tanto no desenvolvimento quanto no binário final.
import {build} from 'esbuild';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const API_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SDK_ENTRY = createRequire(path.join(API_DIR, 'package.json')).resolve('@anthropic-ai/claude-agent-sdk');
const OUTPUT_FILE = path.join(API_DIR, 'dist', 'vendor', 'agent-sdk.cjs');
const NODE_TARGET = 'node18';
// O SDK usa import.meta.url; no CommonJS ele vira o caminho do próprio bundle.
const IMPORT_META_URL_NAME = '__import_meta_url';
const IMPORT_META_BANNER = `const ${IMPORT_META_URL_NAME} = require('url').pathToFileURL(__filename).href;`;

await build({
  entryPoints: [SDK_ENTRY],
  outfile: OUTPUT_FILE,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: NODE_TARGET,
  define: {'import.meta.url': IMPORT_META_URL_NAME},
  banner: {js: IMPORT_META_BANNER},
  logLevel: 'warning',
});

console.log(`[agent-sdk] bundle gerado em ${path.relative(API_DIR, OUTPUT_FILE)}`);
