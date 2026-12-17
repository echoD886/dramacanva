import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { unzipSync, strFromU8 } from 'fflate';
import { PNG } from 'pngjs';

const base = 'http://127.0.0.1:' + (process.env.PORT || 4317);
const fixture = async (name) =>
  JSON.parse(await readFile(new URL('./examples/' + name + '.json', import.meta.url), 'utf8'));
async function request(path, value) {
  const response = await fetch(base + path, {
    signal: AbortSignal.timeout(15000),
    ...(value === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(value),
        }),
  });
  assert.equal(response.status, 200, path + ' returned ' + response.status);
  if (response.headers.get('content-type') === 'image/png') {
    const image = PNG.sync.read(Buffer.from(await response.arrayBuffer()));
    assert.deepEqual([image.width, image.height], [960, 540]);
    return image;
  }
  return response.json();
}
const health = await request('/health');
const frame = await request('/preview.png');
const draft = await request('/v1/project_from_text', {
  title: 'Two shots',
  script: 'Arrival.\n\nDeparture.',
});
assert.equal(draft.shots.length, 2);
const sample = await request('/sample.json');
assert.deepEqual(await request('/v1/project_validate', sample), sample);
const page = await fetch(base + '/canvas?directorProject=sample');
const web = page.ok;
if (web) {
  const html = await page.text();
  assert.match(html, /data-director="local"/);
  const script = html.match(/<script[^>]+src="(\/assets\/[^"]+\.js)"/)?.[1];
  assert.ok(script);
  assert.match((await fetch(base + script)).headers.get('content-type'), /javascript/);
  const model = await fetch(base + '/previs/mannequin.glb');
  assert.equal(
    Buffer.from(await model.arrayBuffer())
      .subarray(0, 4)
      .toString(),
    'glTF',
  );
  console.log('Verified the workspace entry, JS bundle and 3D mannequin.');
} else if (process.env.npm_package_name === 'dramacanva') {
  throw new Error('Run npm start at the repository root to serve the workspace.');
}
const exported = await fetch(base + '/v1/project_export', {
  method: 'POST',
  headers: { 'content-type': 'application/json', ...(web ? { origin: base } : {}) },
  body: JSON.stringify(sample),
});
assert.equal(exported.status, 200);
const files = unzipSync(new Uint8Array(await exported.arrayBuffer()));
assert.deepEqual(JSON.parse(strFromU8(files['project.json'])), sample);
assert.equal(PNG.sync.read(Buffer.from(files['frames/03.png'])).width, 960);
console.log('Verified paragraph splitting and three-shot ZIP export.');
const plan = await request('/v1/plan', await fixture('plan'));
assert.ok(frame.data && plan.data && !frame.data.equals(plan.data));
const board = await fixture('board');
const changed = await request('/v1/storyboard_edit', {
  board,
  shots: [2],
  field: 'durationSeconds',
  values: [5],
  reason: 'Hold on the ticket.',
});
assert.equal((await request('/v1/storyboard_read', changed)).totalSeconds, 11);
const client = new Client({ name: 'dramacanva-check', version: '1.0.0' });
try {
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL('./src/mcp.js', import.meta.url))],
    }),
  );
  const catalog = await client.listTools();
  assert.deepEqual(catalog.tools.map((t) => t.name).sort(), health.tools.sort());
  const result = await client.callTool({ name: 'scene_preset', arguments: { location: 'office' } });
  assert.ok(JSON.parse(result.content[0].text).objects.some((item) => item.kind === 'table'));
} finally {
  await client.close();
}
console.log(
  'Verified two rendered frames, shot revision and ' + health.tools.length + ' MCP tools.',
);
console.log('Preview: ' + base + '/preview.png');
console.log(
  'AI storyboard: ' +
    (health.modelConfigured
      ? 'configured, provider not contacted'
      : 'set DIRECTOR_BASE_URL and DIRECTOR_MODEL to enable'),
);
