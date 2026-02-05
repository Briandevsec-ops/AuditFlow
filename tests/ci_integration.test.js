import fs from 'fs';
import path from 'path';

export async function run() {
  const ci = path.join(process.cwd(), '.github', 'workflows', 'ci.yml');
  if (!fs.existsSync(ci)) throw new Error('.github/workflows/ci.yml missing');
  const txt = fs.readFileSync(ci, 'utf8');
  if (!/npm test/.test(txt)) throw new Error('CI workflow does not run `npm test` for API');

  const deploy = path.join(process.cwd(), '.github', 'workflows', 'deploy-foundry.yml');
  if (!fs.existsSync(deploy)) console.warn('deploy-foundry.yml not found — Foundry deploy workflow absent (ok for local-only demos)');
  console.log('CI INTEGRATION: OK — basic CI checks present');
}
