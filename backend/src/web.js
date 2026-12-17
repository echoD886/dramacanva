import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
};
export async function serveWorkspace(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/' && !req.headers.accept?.includes('text/html')) return false;
  if (path === '/') {
    res.writeHead(302, { location: '/canvas' }).end();
    return true;
  }
  if (path.startsWith('/api/') || path.startsWith('/v1/')) return false;
  const file = resolve(folder, '.' + path);
  if (!file.startsWith(folder) || path.includes('/.')) return false;
  const asset = /^\/(assets|brand|previs|demo)\//.test(path);
  try {
    const body = asset
      ? await readFile(file)
      : (await readFile(folder + 'index.html', 'utf8')).replace(
          '<html lang="en">',
          '<html lang="en" data-director="local">',
        );
    res.writeHead(200, {
      'content-type': asset ? types[extname(file)] || 'application/octet-stream' : types['.html'],
      'cache-control':
        asset && path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(body);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return false;
    throw error;
  }
}
