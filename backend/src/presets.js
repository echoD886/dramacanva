import { z } from 'zod';
import { scene } from './director.js';

// Static World Engine set layouts, adapted from directorStagePresets and the
// platform template. Convert centered props to the renderer's base coordinates.
export const presetInput = z.strictObject({
  location: z.enum(['subwayPlatform', 'office', 'living', 'bedroom']),
});

const props = {
  door: ['box', [1.09, 2.385, 0.14], '#9d6446'],
  window: ['box', [2.3, 1.8025, 0.17], '#bfedf2', -0.93],
  board: ['box', [1.65, 1.085, 0.16], '#f4f3eb', -0.56],
  desk: ['table', [2.6 / 1.7, 1, 1.3 / 0.85], '#b7815c'],
  bench: ['bench', [2.4 / 1.7, 1.1 / 0.955, 0.6 / 0.55], '#d9814a'],
  column: ['box', [0.45, 3.4, 0.45], '#66848b'],
  phone: ['box', [0.075, 0.15, 0.012], '#273641'],
  bed: ['box', [1.85, 0.5, 2.23], '#7695b2', 0.075],
  sofa: ['bench', [2.24 / 1.7, 1, 0.9 / 0.55], '#54918d'],
  chair: ['bench', [0.7 / 1.7, 1.2, 0.7 / 0.55], '#426069'],
};
const door = ['door', 3, 0, -3],
  windowProp = ['window', -2, 1.8, -3];
const layouts = {
  living: [['sofa', 0, 0, -1.4], ['desk', 0, 0, 0.5], door, windowProp],
  bedroom: [['bed', 0, 0, -1], door, windowProp, ['phone', 0.5, 0.6, 0.4]],
  office: [['desk', 0, 0, 0], ['chair', 0, 0, -1], door, ['board', 0, 1.8, -3]],
  subwayPlatform: [
    ['column', -4, 0, -2],
    ['column', 0, 0, -2],
    ['column', 4, 0, -2],
    ['bench', 2, 0, -1],
  ],
};

export function stagePreset({ location }) {
  const platform = location === 'subwayPlatform';
  const objects = layouts[location].map(([prop, x, y, z], i) => {
    const [kind, size, color, offset = 0] = props[prop];
    return { id: prop + '-' + (i + 1), kind, size, color, position: [x, y + offset, z] };
  });
  objects.unshift(
    { id: 'ground', kind: 'box', position: [0, -0.2, 0], size: [16, 0.2, 6], color: '#d8cfbd' },
    {
      id: 'wall',
      kind: 'box',
      position: [0, 0, platform ? -2.9 : -3.25],
      size: [16, 3.4, 0.2],
      color: platform ? '#345760' : '#90aaa8',
    },
  );
  if (platform)
    objects.push({
      id: 'edge',
      kind: 'box',
      position: [0, 0, 2.8],
      size: [16, 0.1, 0.2],
      color: '#f7b84a',
    });
  return scene.parse({
    title: location,
    camera: { position: [2.4, 1.8, 6], target: [0, 1, -0.5], fov: 38 },
    objects,
  });
}
