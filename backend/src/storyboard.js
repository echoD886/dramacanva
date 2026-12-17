import { z } from 'zod';

const text = z.string().trim().min(1);
export const storyInput = z.strictObject({
  script: text.max(24000),
  count: z.number().int().min(1).max(24).default(4),
});
export const board = z.strictObject({
  title: text.max(200),
  shots: z
    .array(
      z.strictObject({
        description: text.max(1200),
        framing: z.enum(['wide', 'medium', 'close', 'detail']),
        durationSeconds: z.number().positive().max(120),
        dialogue: z.string().max(1200),
      }),
    )
    .min(1)
    .max(24),
});

export class ModelError extends Error {}
export class MissingModel extends Error {}

export async function storyboard(input, config = process.env) {
  const { script, count } = storyInput.parse(input);
  const { DIRECTOR_BASE_URL: base, DIRECTOR_MODEL: model, DIRECTOR_API_KEY: key } = config;
  if (!base || !model)
    throw new MissingModel('Set DIRECTOR_BASE_URL and DIRECTOR_MODEL to enable AI storyboards.');
  const headers = { 'content-type': 'application/json' };
  if (key) headers.authorization = 'Bearer ' + key;
  const messages = [
    {
      role: 'system',
      content:
        'Turn the script into exactly ' +
        count +
        ' numbered-in-order shots in its original language. Return one JSON object with title and shots. Each shot has description (a visible still composition), framing (wide, medium, close or detail), durationSeconds (a number from 1 to 120) and dialogue (verbatim dialogue or an empty string). Do not add keys.',
    },
    { role: 'user', content: script },
  ];
  let res;
  try {
    res = await fetch(base.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(90000),
      body: JSON.stringify({ model, messages, response_format: { type: 'json_object' } }),
    });
  } catch {
    throw new ModelError('Model endpoint unreachable or timed out.');
  }
  if (!res.ok) throw new ModelError('Model endpoint returned HTTP ' + res.status);
  try {
    const data = await res.json();
    const result = board.parse(JSON.parse(data.choices[0].message.content));
    if (result.shots.length !== count) throw new Error();
    return result;
  } catch {
    throw new ModelError(
      'Model output did not match the requested storyboard schema or shot count.',
    );
  }
}

// Adapt the director agent's targeted revision rule to the public shot schema.
// Shot numbers start at one. A revision can touch only the requested field.
export const revision = z
  .strictObject({
    board,
    shots: z.array(z.number().int().positive()).min(1).max(24),
    reason: z
      .string()
      .trim()
      .min(1)
      .refine((value) => Buffer.byteLength(value) <= 1200),
    field: z.enum(['description', 'framing', 'durationSeconds', 'dialogue']),
    values: z
      .array(z.union([z.string(), z.number()]))
      .min(1)
      .max(24),
  })
  .refine(
    ({ shots, board, values }) =>
      shots.length === values.length &&
      new Set(shots).size === shots.length &&
      shots.every((n) => n <= board.shots.length),
    'Use unique, in-range shot numbers and one value per shot',
  );

export function reviseBoard(input) {
  const { board: previous, shots, field, values } = revision.parse(input);
  const next = previous.shots.slice();
  for (const [index, n] of shots.entries())
    next[n - 1] = { ...next[n - 1], [field]: values[index] };
  return board.parse({ ...previous, shots: next });
}
