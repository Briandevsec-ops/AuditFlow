import fs from 'fs';
import path from 'path';

export async function run() {
  const dir = path.join(process.cwd(), 'foundry', 'prompt_flows');
  if (!fs.existsSync(dir)) throw new Error('prompt_flows directory missing');

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  if (files.length === 0) throw new Error('no prompt flow files found in foundry/prompt_flows');

  for (const f of files) {
    const p = path.join(dir, f);
    let j;
    try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Error(`${f} is not valid JSON: ${e.message}`); }

    if (!j.name) throw new Error(`${f}: missing top-level 'name'`);
    if (!j.model) throw new Error(`${f}: missing top-level 'model'`);
    if (!Array.isArray(j.steps) || j.steps.length === 0) throw new Error(`${f}: 'steps' must be a non-empty array`);

    for (const [i, s] of j.steps.entries()) {
      if (!s.id) throw new Error(`${f}: step[${i}] missing 'id'`);
      if (!s.type) throw new Error(`${f}: step[${i}] missing 'type'`);
      if (s.type === 'model' && !s.prompt) throw new Error(`${f}: step[${i}] type=model requires 'prompt'`);
      if (s.type === 'tool' && !s.tool) throw new Error(`${f}: step[${i}] type=tool requires 'tool'`);
    }
  }

  console.log('PROMPT FLOWS: OK — found', files.length, 'flow(s) and basic schema is valid');
}
