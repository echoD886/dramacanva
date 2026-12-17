import { createServer } from 'node:http';
import sample from '../examples/scene.json' with { type: 'json' };
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZodError } from 'zod';
import { tools, callTool } from './tools.js';
import { MissingModel, ModelError } from './storyboard.js';
import { archive, project, sampleProject } from './projects.js';
import { serveWorkspace } from './web.js';
import { runPlan } from './agent.js';

export function directorServer() {
  return createServer(async (req, res) => {
    const send = (status, value) => {
      const png = Buffer.isBuffer(value);
      res.writeHead(status, {
        'content-type': png ? 'image/png' : 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      res.end(png ? value : JSON.stringify(value));
    };
    if (req.method === 'GET' && req.url === '/health')
      return send(200, {
        tools: Object.keys(tools),
        modelConfigured: Boolean(process.env.DIRECTOR_BASE_URL && process.env.DIRECTOR_MODEL),
      });
    if (req.method === 'GET' && req.url === '/sample.json') return send(200, await sampleProject());
    if (req.method === 'GET' && process.env.DIRECTOR_WEB === '1' && req.url !== '/preview.png') {
      try {
        if (await serveWorkspace(req, res)) return;
      } catch {
        return send(500, { error: 'Unable to serve local workspace' });
      }
    }
    if (req.method === 'GET' && (req.url === '/' || req.url === '/preview.png'))
      return send(200, await callTool('scene_preview', { scene: sample }));
    const route = req.url.match(/^\/v1\/(\w+)$/)?.[1];
    if (
      req.method !== 'POST' ||
      (!['plan', 'project_export', 'project_validate'].includes(route) &&
        !Object.hasOwn(tools, route))
    )
      return send(404, { error: 'Unknown route' });
    if (
      req.headers.origin &&
      (process.env.DIRECTOR_WEB !== '1' || req.headers.origin !== 'http://' + req.headers.host)
    )
      return send(403, { error: 'Use the local workspace origin' });
    if (req.headers['content-type']?.split(';')[0] !== 'application/json')
      return send(415, { error: 'Expected JSON' });
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 2 * 1024 * 1024) return send(413, { error: 'Body exceeds 2 MiB' });
        chunks.push(chunk);
      }
      const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (route === 'project_validate') return send(200, project.parse(input));
      if (route === 'project_export') {
        const bytes = archive(input);
        res.writeHead(200, {
          'content-type': 'application/zip',
          'content-disposition': 'attachment; filename="dramacanva.zip"',
          'cache-control': 'no-store',
        });
        return res.end(bytes);
      }
      const result = route === 'plan' ? await runPlan(input) : await callTool(route, input);
      send(200, result);
    } catch (error) {
      if (error.code === 'ENOENT') return send(404, { error: 'Local project not found' });
      if (error.code === 'EACCES' || error.code === 'EPERM')
        return send(500, {
          error: 'Project folder is not writable. Set DIRECTOR_DATA_DIR to a writable path.',
        });
      if (error instanceof MissingModel) return send(503, { error: error.message });
      if (error instanceof ModelError) return send(502, { error: error.message });
      if (error instanceof ZodError)
        return send(400, { error: 'Invalid input', issues: error.issues });
      if (error instanceof SyntaxError) return send(400, { error: 'Invalid JSON' });
      send(400, { error: error.message });
    }
  });
}

export function startServer() {
  const port = Number(process.env.PORT ?? 4317);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('PORT must be an integer from 1 to 65535');
  const server = directorServer();
  server.listen(port, '127.0.0.1', () => {
    if (process.env.DIRECTOR_WEB === '1') {
      console.log('DramaCanvas: http://127.0.0.1:' + port + '/canvas');
      console.log('Open example: http://127.0.0.1:' + port + '/canvas?directorProject=sample');
    }
    console.log('Live 3D preview: http://127.0.0.1:' + port + '/preview.png');
    console.log('Run npm run verify in another terminal to test the API and MCP tools.');
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) startServer();
