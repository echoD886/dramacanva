import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { z } from 'zod';
import { scene } from './director.js';
import { board } from './storyboard.js';
import { shotSheet } from './sheet.js';
import { render } from './render.js';
import example from '../examples/scene.json' with { type: 'json' };
import exampleBoard from '../examples/board.json' with { type: 'json' };

const shot = board.shape.shots.element.extend({ scene });
export const project = z.strictObject({
  title: board.shape.title,
  script: z.string().max(24000).default(''),
  shots: z.array(shot).min(1).max(24),
});
const uuid = z.uuid();
const record = z.strictObject({ id: uuid, updatedAt: z.iso.datetime(), project });
export const saveInput = z.strictObject({ id: uuid.optional(), project });
export const openInput = z.strictObject({ id: uuid });

export function projectStore(
  directory = process.env.DIRECTOR_DATA_DIR || join(homedir(), '.dramacanva', 'projects'),
) {
  const file = (id) => join(directory, uuid.parse(id) + '.json');
  async function load(id) {
    const result = record.parse(JSON.parse(await readFile(file(id), 'utf8')));
    if (result.id !== id) throw new Error('Project ID mismatch');
    return result;
  }
  async function save(value) {
    const { id = randomUUID(), project } = saveInput.parse(value);
    const data = { id, updatedAt: new Date().toISOString(), project };
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const temp = join(directory, randomUUID() + '.tmp');
    await writeFile(temp, JSON.stringify(data), { mode: 0o600 });
    await rename(temp, file(id));
    return data;
  }
  async function list() {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const items = [];
    for (const name of await readdir(directory)) {
      if (!name.endsWith('.json') || !uuid.safeParse(name.slice(0, -5)).success) continue;
      const { id, updatedAt, project } = await load(name.slice(0, -5));
      items.push({ id, title: project.title, updatedAt, shots: project.shots.length });
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  return { load, save, list };
}

export function fromBoard(input) {
  const { board, scene, script } = input;
  return project.parse({
    title: board.title,
    script,
    shots: board.shots.map((shot) => ({ ...shot, scene })),
  });
}

export async function sampleProject() {
  const script = await readFile(new URL('../examples/script.txt', import.meta.url), 'utf8');
  const sample = fromBoard({ board: exampleBoard, scene: example, script });
  sample.shots[1].description = 'Bo looks at Lin across the platform.';
  sample.shots[1].scene.camera = {
    position: [-1.6, 1.62, 2.5],
    target: [1.03, 1.29, -0.19],
    fov: 27,
  };
  sample.shots[2].scene.camera = {
    position: [0.55, 0.65, 1.86],
    target: [-1.48, 0.29, 0.47],
    fov: 23,
  };
  sample.shots[2].description = 'The worn suitcase rests by the yellow line.';
  return sample;
}

export function shotList(input) {
  return { title: input.title, shots: input.shots.map(({ scene, ...shot }) => shot) };
}

export function archive(input) {
  const data = project.parse(input);
  const json = (value) => strToU8(JSON.stringify(value, null, 2) + '\n');
  const files = {
    'storyboard.html': strToU8(shotSheet(data)),
    'project.json': json(data),
    'storyboard.json': json(shotList(data)),
    'script.txt': strToU8(data.script),
  };
  for (const [index, shot] of data.shots.entries()) {
    const name = 'frames/' + String(index + 1).padStart(2, '0') + '.png';
    files[name] = [render(shot.scene), { level: 0 }];
  }
  return Buffer.from(zipSync(files));
}
