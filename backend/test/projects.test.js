import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';
import { PNG } from 'pngjs';
import { projectStore, archive, sampleProject, shotList } from '../src/projects.js';
import { callTool } from '../src/tools.js';
import { runPlan } from '../src/agent.js';

test('save a project, reopen after restart, update and save a separate copy', async (t) => {
  const path = await mkdtemp(join(tmpdir(), 'dramacanva-project-'));
  t.after(() => rm(path, { recursive: true, force: true }));
  const store = projectStore(path);
  const project = await sampleProject();
  const first = await store.save({ project });
  assert.deepEqual((await projectStore(path).load(first.id)).project, project);
  first.project.title = 'New cut';
  await store.save({ id: first.id, project: first.project });
  const second = await store.save({ project });
  assert.notEqual(second.id, first.id);
  assert.equal((await store.list()).length, 2);
  assert.equal((await store.load(first.id)).project.title, 'New cut');
  assert.equal((await store.load(second.id)).project.title, project.title);
  await assert.rejects(store.load('../file'));
  await assert.rejects(store.save({ id: first.id, project: { ...project, shots: [] } }));
  assert.equal((await store.load(first.id)).project.title, 'New cut');
});

test('storyboard and starting set become independent shots', async () => {
  const source = await sampleProject();
  const board = shotList(source);
  const scene = await callTool('scene_preset', { location: 'living' });
  const draft = await runPlan([
    {
      tool: 'storyboard_edit',
      input: { board, shots: [1], field: 'durationSeconds', values: [5], reason: 'Pause' },
    },
    { tool: 'project_create', input: { scene } },
  ]);
  draft.shots[0].scene.camera.fov = 50;
  assert.equal(draft.shots[1].scene.camera.fov, scene.camera.fov);
  assert.equal(draft.shots[0].durationSeconds, 5);
});

test('export contains a reusable project, script, shot list and distinct rendered frames', async () => {
  const p = await sampleProject();
  p.title = '站台 <test>';
  const files = unzipSync(archive(p));
  assert.deepEqual(JSON.parse(strFromU8(files['project.json'])), p);
  assert.deepEqual(JSON.parse(strFromU8(files['storyboard.json'])), shotList(p));
  assert.equal(strFromU8(files['script.txt']), p.script);
  assert.match(strFromU8(files['storyboard.html']), /站台 &lt;test&gt;/);
  assert.match(strFromU8(files['storyboard.html']), /frames\/03.png/);
  assert.equal(PNG.sync.read(Buffer.from(files['frames/01.png'])).width, 960);
  assert.notDeepEqual(files['frames/02.png'], files['frames/03.png']);
});

test('a plain text script makes an editable project without credentials', async () => {
  const draft = await callTool('project_from_text', {
    title: 'Arrival',
    script: 'A suitcase.\r\n\r\nLin turns.\n\n\nA ticket.',
    location: 'office',
  });
  assert.equal(draft.shots.length, 3);
  assert.equal(draft.shots[1].description, 'Lin turns.');
  assert.equal(draft.shots[0].scene.title, 'office');
  await assert.rejects(
    callTool('project_from_text', { title: 'Long', script: Array(25).fill('shot').join('\n\n') }),
  );
});
