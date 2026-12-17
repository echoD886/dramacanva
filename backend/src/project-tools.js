import { z } from 'zod';
import { presetInput, stagePreset } from './presets.js';
import { board } from './storyboard.js';
import { scene } from './director.js';
import { projectStore, openInput, saveInput, fromBoard } from './projects.js';

export function projectTools(store = projectStore()) {
  return {
    project_from_text: {
      description:
        'Start an offline project. Each blank-line-separated paragraph becomes one shot on the same static set. No model call.',
      schema: z.strictObject({
        title: board.shape.title,
        script: z.string().trim().min(1).max(24000),
        location: presetInput.shape.location.default('office'),
      }),
      run: ({ title, script, location }) => {
        const paragraphs = script
          .split(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/)
          .map((p) => p.trim())
          .filter(Boolean);
        if (paragraphs.length > 24 || paragraphs.some((p) => p.length > 1200))
          throw new Error('Use at most 24 paragraphs of up to 1,200 characters each.');
        const shots = paragraphs.map((description) => ({
          description,
          framing: 'medium',
          durationSeconds: 4,
          dialogue: '',
        }));
        return fromBoard({ board: { title, shots }, script, scene: stagePreset({ location }) });
      },
    },
    project_create: {
      description:
        'Combine a storyboard and a starting scene into an editable draft. Each shot keeps its own static scene. Use project_save to persist it.',
      schema: z.strictObject({ board, scene, script: z.string().max(24000).optional() }),
      run: fromBoard,
    },
    project_list: {
      description: 'List saved local projects by title, ID, shot count and modification date.',
      schema: z.strictObject({}),
      run: () => store.list(),
    },
    project_open: {
      description: 'Open a local project by its ID.',
      schema: openInput,
      run: ({ id }) => store.load(id),
    },
    project_save: {
      description:
        'Save a project locally. Omit id to save a new copy. Only supply id to update that project.',
      schema: saveInput,
      run: (value) => store.save(value),
    },
  };
}
