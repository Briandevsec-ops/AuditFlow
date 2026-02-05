import fs from 'fs';
import path from 'path';

export async function run() {
  const p = path.join(process.cwd(), 'foundry', 'ai_search', 'index_schema.json');
  if (!fs.existsSync(p)) throw new Error('ai_search/index_schema.json not found');
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));

  if (!j.name) throw new Error('ai_search: missing name');
  if (!Array.isArray(j.fields)) throw new Error('ai_search: fields must be an array');

  const hasEmbedding = j.fields.some(f => /embedding_vector/i.test(f.name));
  if (!hasEmbedding) throw new Error('ai_search: no embedding_vector field found in fields');

  if (!j.vectorSettings || !j.vectorSettings.model) throw new Error('ai_search: missing vectorSettings.model');
  console.log('AI SEARCH SCHEMA: OK — embedding field and vectorSettings present');
}
