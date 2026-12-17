import { z } from 'zod';

const name = z.string().trim().min(1).max(100);
const xyz = z.array(z.number().min(-100).max(100)).length(3);
export const camera = z
  .strictObject({
    position: xyz,
    target: xyz,
    fov: z.number().min(10).max(110),
  })
  .refine(
    ({ position, target }) => position.some((n, i) => n !== target[i]),
    'Camera and target must differ',
  );
export const item = z.strictObject({
  id: name,
  kind: z.enum(['actor', 'box', 'sphere', 'bench', 'table']),
  position: xyz,
  yaw: z.number().default(0),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  size: z.array(z.number().positive().max(100)).length(3).default([1, 1, 1]),
});
export const scene = z
  .strictObject({
    title: name,
    camera,
    objects: z.array(item).max(48),
  })
  .refine(
    (s) => new Set(s.objects.map((o) => o.id)).size === s.objects.length,
    'Duplicate object ID',
  );

export const edit = z.strictObject({
  scene,
  camera: camera.optional(),
  put: z.array(item).max(48).default([]),
  remove: z.array(name).max(48).default([]),
});

export function updateScene(input) {
  const { scene: old, camera, put, remove } = edit.parse(input);
  const objects = new Map(old.objects.map((o) => [o.id, o]));
  for (const id of remove) {
    if (!objects.delete(id)) throw new Error('Unknown object ID: ' + id);
  }
  for (const obj of put) objects.set(obj.id, obj);
  return scene.parse({ ...old, camera: camera ?? old.camera, objects: [...objects.values()] });
}
