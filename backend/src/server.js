import { createServer } from 'node:http';
import sample from '../examples/scene.json' with { type: 'json' };
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZodError } from 'zod';
import { tools, callTool } from './tools.js';
import { MissingModel, ModelError } from './storyboard.js';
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
    if (req.method === 'GET' && req.url === '/')
      return send(200, await callTool('scene_preview', { scene: sample }));
    const route = req.url.match(/^\/v1\/(\w+)$/)?.[1];
    if (req.method !== 'POST' || (route !== 'plan' && !Object.hasOwn(tools, route)))
      return send(404, { error: 'Unknown route' });
    if (req.headers.origin || req.headers['content-type']?.split(';')[0] !== 'application/json')
      return send(415, { error: 'Use a local JSON API client' });
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 512 * 1024) return send(413, { error: 'Body exceeds 512 KiB' });
        chunks.push(chunk);
      }
      const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const result = route === 'plan' ? await runPlan(input) : await callTool(route, input);
      send(200, result);
    } catch (error) {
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
    console.log('Live 3D preview: http://127.0.0.1:' + port + '/');
    console.log('Run npm run verify in another terminal to test the API and MCP tools.');
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) startServer();
