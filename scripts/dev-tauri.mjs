import {execFileSync, spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_DIR = path.join(ROOT_DIR, 'apps', 'api');
const TSC_BIN = createRequire(path.join(API_DIR, 'package.json')).resolve('typescript/bin/tsc');
const TAURI_BIN = path.join(ROOT_DIR, 'node_modules', '@tauri-apps', 'cli', 'tauri.js');
const BUNDLE_SCRIPT = path.join(API_DIR, 'scripts', 'bundle-agent-sdk.mjs');
const EXIT_FAILURE = 1;

function run(args, cwd) {
  return spawn(process.execPath, args, {
    cwd,
    stdio: 'inherit',
    env: {...process.env, API_HOT_RELOAD: 'true'},
  });
}

// O watch do tsc não gera o bundle do Claude Agent SDK: gera uma vez antes.
execFileSync(process.execPath, [BUNDLE_SCRIPT], {cwd: API_DIR, stdio: 'inherit'});

// Recompila a API a cada alteração; a própria API percebe e reinicia.
const compiler = run([TSC_BIN, '--watch', '--preserveWatchOutput', '-p', 'tsconfig.json'], API_DIR);
const tauri = run([TAURI_BIN, 'dev'], ROOT_DIR);

tauri.on('exit', code => {
  compiler.kill();
  process.exit(code ?? EXIT_FAILURE);
});
