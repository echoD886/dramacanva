import { z } from 'zod';
import { scene, edit, updateScene } from './director.js';
import { render } from './render.js';
import { storyInput, storyboard, board, revision, reviseBoard } from './storyboard.js';

import { projectTools } from './project-tools.js';
import { presetInput, stagePreset } from './presets.js';

export const tools = {
  ...projectTools(),
  scene_preset: {
    description:
      'Load a static World Engine set with a fixed camera. Edit the returned objects to stage your shot.',
    schema: presetInput,
    run: stagePreset,
  },
  storyboard_edit: {
    description:
      'Revise a single field on selected shots, numbered from one. Supply one replacement value per shot and a reason.',
    schema: revision,
    run: reviseBoard,
  },
  scene_create: {
    description:
      'Create a static scene from explicit coordinates. Object origins are at the base, Y is up, yaw and vertical FOV use degrees.',
    schema: scene,
    run: (value) => value,
  },
  scene_edit: {
    description:
      'Return a revised scene. Put replaces complete objects by ID. Supply a camera to change the fixed view.',
    schema: edit,
    run: updateScene,
  },
  scene_preview: {
    description: 'Render a scene as a 960 × 540 PNG without sending it to a model.',
    schema: z.strictObject({ scene }),
    run: ({ scene }) => render(scene),
  },
  storyboard_generate: {
    description:
      'Send a script to the configured language model for a shot list. Provider charges may apply.',
    schema: storyInput,
    run: (input) => storyboard(input),
  },
  storyboard_read: {
    description: 'Validate a supplied storyboard locally and calculate its running time.',
    schema: board,
    run: (value) => ({
      ...value,
      totalSeconds: value.shots.reduce((sum, shot) => sum + shot.durationSeconds, 0),
    }),
  },
};

export async function callTool(name, input) {
  if (!Object.hasOwn(tools, name)) throw new Error('Unknown tool: ' + name);
  const tool = tools[name];
  return tool.run(tool.schema.parse(input));
}
