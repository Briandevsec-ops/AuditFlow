import fs from 'fs';
import path from 'path';
import assert from 'assert';
import request from 'supertest';
import app from '../src/app.js';

async function run() {
  // health check
  const h = await request(app).get('/health').expect(200);
  assert.strictEqual(h.body.status, 'ok');

  // prepare a small dummy file (the extractor uses mock data so content is irrelevant)
  const tmpFile = path.join(process.cwd(), 'test-file.txt');
  fs.writeFileSync(tmpFile, 'demo');

  const res = await request(app).post('/upload').attach('file', tmpFile);
  fs.unlinkSync(tmpFile);

  assert.strictEqual(res.status, 200);
  assert.ok(res.body.extraction, 'extraction missing');
  assert.ok(res.body.compliance, 'compliance missing');
  assert.ok(res.body.risk, 'risk missing');

  console.log('SMOKE TEST: ok — /health and /upload behaved as expected');
}

run().catch(err => {
  console.error('SMOKE TEST: failed', err);
  process.exit(1);
});
