import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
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
const frame = await request('/');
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
console.log('Preview: ' + base + '/');
console.log(
  'AI storyboard: ' +
    (health.modelConfigured
      ? 'configured, provider not contacted'
      : 'set DIRECTOR_BASE_URL and DIRECTOR_MODEL to enable'),
);
