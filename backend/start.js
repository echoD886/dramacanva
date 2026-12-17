// Allow a fresh checkout to start without installing the separate web preview.
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const require = createRequire(import.meta.url);
const lock = JSON.parse(readFileSync(new URL('./package-lock.json', import.meta.url), 'utf8'));
const ready = Object.entries(lock.packages).every(([name, entry]) => {
  if (!name || entry.optional) return true;
  const file = root + '/' + name + '/package.json';
  return existsSync(file) && require(file).version === entry.version;
});
if (!ready) {
  const npm = process.env.npm_execpath;
  const args = ['ci', '--ignore-scripts', '--no-audit', '--no-fund'];
  execFileSync(npm ? process.execPath : 'npm', npm ? [npm, ...args] : args, {
    cwd: root,
    stdio: 'inherit',
  });
}
const { startServer } = await import('./src/server.js');
startServer();
