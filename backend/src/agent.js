import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { callTool } from './tools.js';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Each step can use the preceding result as its scene or storyboard.
const plan = z
  .array(
    z.strictObject({
      tool: z.string(),
      input: z.record(z.string(), z.unknown()).default({}),
    }),
  )
  .min(1)
  .max(16);

export async function runPlan(value) {
  let result;
  for (const { tool, input } of plan.parse(value)) {
    if (tool === 'scene_edit' || tool === 'scene_preview')
      result = await callTool(tool, { scene: result, ...input });
    else if (tool === 'storyboard_edit') result = await callTool(tool, { board: result, ...input });
    else if (tool === 'storyboard_read' && !Object.keys(input).length)
      result = await callTool(tool, result);
    else result = await callTool(tool, input);
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [name, file, ...args] = process.argv.slice(2);
    if (!name || !file) throw new Error('Usage: node src/agent.js <tool|plan> <file> [shot count]');
    const source = await readFile(file, 'utf8');
    let result;
    if (name === 'plan') result = await runPlan(JSON.parse(source));
    else if (name === 'storyboard_generate')
      result = await callTool(name, { script: source, count: args.length ? Number(args[0]) : 4 });
    else {
      const data = JSON.parse(source);
      result = await callTool(name, name === 'scene_preview' ? { scene: data } : data);
    }
    process.stdout.write(Buffer.isBuffer(result) ? result : JSON.stringify(result, null, 2) + '\n');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
