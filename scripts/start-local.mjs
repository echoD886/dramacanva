// Build the existing browser workspace once, then serve it from the local API.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
process.chdir(root);
const stamp = 'dist/.local-build';
const built = existsSync(stamp) && existsSync('dist/index.html') ? statSync(stamp).mtimeMs : 0;
function changed(path) {
  const info = statSync(path);
  if (info.mtimeMs > built) return true;
  return info.isDirectory() && readdirSync(path).some((name) => changed(path + '/' + name));
}
if (
  [
    'src',
    'public',
    'index.html',
    'package.json',
    'bun.lock',
    'patches',
    'vite.config.ts',
    'postcss.config.mjs',
  ].some(changed)
) {
  const installed = spawnSync('bun', ['--version'], { encoding: 'utf8' });
  const version = JSON.parse(readFileSync('package.json', 'utf8')).packageManager;
  const run = (...args) => {
    const options = {
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: args[0] === 'install' ? 'development' : 'production' },
    };
    if (installed.status === 0) execFileSync('bun', args, options);
    else
      execFileSync(
        process.execPath,
        [process.env.npm_execpath, 'exec', '--yes', '--package=' + version, '--', 'bun', ...args],
        options,
      );
  };
  run('install', '--frozen-lockfile', '--ignore-scripts');
  run('run', 'build');
  writeFileSync(stamp, '');
}
process.env.DIRECTOR_WEB = '1';
await import('../backend/start.js');
