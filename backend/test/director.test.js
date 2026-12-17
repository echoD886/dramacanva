import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { PNG } from 'pngjs';
import { callTool, tools } from '../src/tools.js';
import { directorServer } from '../src/server.js';
import { runPlan } from '../src/agent.js';
import { storyboard, ModelError, MissingModel } from '../src/storyboard.js';

const fixture = async (file) =>
  JSON.parse(await readFile(new URL('../examples/' + file, import.meta.url)));
const scene = await fixture('scene.json');
const plan = await fixture('plan.json');

async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port;
}

test('static edits retain untouched objects and do not mutate the input', async () => {
  const camera = { ...scene.camera, fov: 23 };
  const result = await callTool('scene_edit', {
    scene,
    camera,
    remove: ['Bo'],
    put: [{ ...scene.objects[0], color: '#abcdef' }],
  });
  assert.equal(result.objects[0].color, '#abcdef');
  assert.equal(result.objects.length, scene.objects.length - 1);
  assert.equal(result.camera.fov, 23);
  assert.equal(scene.camera.fov, 32);
  await assert.rejects(
    callTool('scene_create', { ...scene, objects: [scene.objects[0], scene.objects[0]] }),
    /Duplicate/,
  );
  await assert.rejects(callTool('scene_create', { ...scene, keyframes: [] }));
  await assert.rejects(callTool('scene_edit', { scene, remove: ['missing'] }), /Unknown object/);
});

test('manual framing changes the rendered PNG', async () => {
  const png = await callTool('scene_preview', { scene });
  const image = PNG.sync.read(png);
  assert.deepEqual([image.width, image.height], [960, 540]);
  const other = await callTool('scene_preview', {
    scene: { ...scene, camera: { ...scene.camera, fov: 50 } },
  });
  assert.notDeepEqual(png, other);
  assert.ok(image.data.some((_, i) => i % 4 === 0 && image.data[i] > image.data[i + 1] * 2));
});

test('agent passes scenes between steps and only dispatches registered tools', async () => {
  assert.equal(PNG.sync.read(await runPlan(plan)).width, 960);
  await assert.rejects(runPlan([{ tool: 'constructor' }]), /Unknown tool/);
});

test('storyboards require a model and validate the response and shot count', async (t) => {
  const request = { script: 'A phone rings.', count: 1 };
  await assert.rejects(storyboard(request, {}), MissingModel);
  let body, auth, url;
  const shot = {
    framing: 'detail',
    durationSeconds: 2,
    description: 'A phone on a desk.',
    dialogue: '',
  };
  const base = await listen(
    t,
    createServer(async (req, res) => {
      url = req.url;
      auth = req.headers.authorization;
      let raw = '';
      for await (const chunk of req) raw += chunk;
      body = JSON.parse(raw);
      res.end(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ title: 'Call', shots: [shot] }) } }],
        }),
      );
    }),
  );
  const config = {
    DIRECTOR_BASE_URL: base + '/v1/',
    DIRECTOR_MODEL: 'test-model',
    DIRECTOR_API_KEY: 'test-only',
  };
  const board = await storyboard(request, config);
  assert.equal(url, '/v1/chat/completions');
  assert.equal(body.messages.at(-1).content, request.script);
  assert.equal(auth, 'Bearer test-only');
  assert.equal((await callTool('storyboard_read', board)).totalSeconds, 2);
  await assert.rejects(storyboard({ ...request, count: 2 }, config), ModelError);
});

test('local HTTP serves real PNGs, rejects malformed requests and unknown routes', async (t) => {
  const base = await listen(t, directorServer());
  const post = (route, value) =>
    fetch(base + '/v1/' + route, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(value),
    });
  const result = await post('scene_preview', { scene });
  assert.equal(result.headers.get('content-type'), 'image/png');
  assert.equal(PNG.sync.read(Buffer.from(await result.arrayBuffer())).height, 540);
  assert.equal((await post('scene_create', {})).status, 400);
  assert.equal((await post('unknown', {})).status, 404);
  assert.equal((await post('plan', plan)).status, 200);
});

test('MCP stdio exposes only the public tools and returns a PNG to clients', async (t) => {
  const client = new Client({ name: 'test', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath, args: ['src/mcp.js'] });
  await client.connect(transport);
  t.after(() => client.close());
  const catalog = await client.listTools();
  assert.deepEqual(catalog.tools.map((tool) => tool.name).sort(), Object.keys(tools).sort());
  const created = await client.callTool({ name: 'scene_create', arguments: scene });
  assert.equal(JSON.parse(created.content[0].text).title, scene.title);
  const preview = await client.callTool({ name: 'scene_preview', arguments: { scene } });
  assert.equal(preview.content[0].type, 'image');
  assert.equal(PNG.sync.read(Buffer.from(preview.content[0].data, 'base64')).width, 960);
});

test('a floor that extends behind the camera remains visible at the center of the frame', async () => {
  const room = {
    title: 'room',
    camera: { position: [0, 1.6, 3], target: [0, 0, 0], fov: 46 },
    objects: [
      { id: 'floor', kind: 'box', position: [0, -0.1, 0], size: [12, 0.1, 12], color: '#ee2233' },
    ],
  };
  const png = PNG.sync.read(await callTool('scene_preview', { scene: room }));
  const center = 4 * (270 * png.width + 480);
  assert.ok(png.data[center] > png.data[center + 1] * 2);
});

test('four static layouts render through the agent without a model', async () => {
  for (const location of ['office', 'living', 'bedroom', 'subwayPlatform']) {
    const steps = [{ tool: 'scene_preset', input: { location } }, { tool: 'scene_preview' }];
    const image = PNG.sync.read(await runPlan(steps));
    assert.equal(image.width, 960);
    assert.ok(image.data.some((b, i) => i % 4 === 0 && b < 150));
  }
});

test('revision changes only selected fields and rejects duplicate or invalid shot numbers', async () => {
  const board = await fixture('board.json');
  const input = {
    board,
    shots: [1, 3],
    field: 'durationSeconds',
    values: [6, 5],
    reason: 'Hold on the platform and clock.',
  };
  const result = await callTool('storyboard_edit', input);
  assert.deepEqual(result.shots[1], board.shots[1]);
  assert.equal(result.shots[0].description, board.shots[0].description);
  assert.equal(board.shots[0].durationSeconds, 4);
  assert.equal(result.shots[2].durationSeconds, 5);
  for (const shots of [[1, 1], [0, 1], [1, 4], [1]])
    await assert.rejects(callTool('storyboard_edit', { ...input, shots }));
  await assert.rejects(callTool('storyboard_edit', { ...input, values: [5, -1] }));
  await assert.rejects(callTool('storyboard_edit', { ...input, reason: ' ' }));
});

test('service root renders the example without a model and health exposes no secrets', async (t) => {
  const base = await listen(t, directorServer());
  const res = await fetch(base + '/');
  assert.equal(res.headers.get('content-type'), 'image/png');
  assert.equal(PNG.sync.read(Buffer.from(await res.arrayBuffer())).height, 540);
  const data = await (await fetch(base + '/health')).json();
  assert.deepEqual(Object.keys(data).sort(), ['modelConfigured', 'tools']);
});
