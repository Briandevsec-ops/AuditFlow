import fs from 'fs';
import path from 'path';

const SECRET_REGEX = /(?:FOUNDRY_API_KEY|AZURE_[A-Z0-9_]+|-----BEGIN\s+PRIVATE\s+KEY-----|AIza[0-9A-Za-z_-]{35}|AKIA[0-9A-Z]{16})/;
const ALLOWED_FILES = ['.env.example', 'README.md', 'DEPLOYMENT.md'];

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

export async function run() {
  const root = process.cwd();
  const files = walk(root).filter(f => f.endsWith('.json') || f.endsWith('.yml') || f.endsWith('.yaml') || f.endsWith('.env') || f.endsWith('.md') || f.endsWith('.js') || f.endsWith('.ps1'));

  const hits = [];
  for (const f of files) {
    const rel = path.relative(root, f);
    if (ALLOWED_FILES.includes(rel)) continue;
    const txt = fs.readFileSync(f, 'utf8');
    if (SECRET_REGEX.test(txt)) hits.push(rel);
  }

  if (hits.length) throw new Error('Potential secrets found in repo files: ' + hits.join(', '));

  // ensure .env.example has placeholder variables but not real-looking keys
  const envEx = path.join(root, 'api', '.env.example');
  if (!fs.existsSync(envEx)) throw new Error('api/.env.example missing');
  const envTxt = fs.readFileSync(envEx, 'utf8');
  if (/=[A-Za-z0-9_-]{20,}/.test(envTxt)) throw new Error('.env.example appears to contain real secret values');

  console.log('SECURITY SCAN: OK — no obvious secrets committed and .env.example is safe');
}
