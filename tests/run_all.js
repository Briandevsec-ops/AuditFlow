import { run as pf } from './prompt_flows.test.js';
import { run as ai } from './ai_search_schema.test.js';
import { run as sec } from './security.test.js';
import { run as ci } from './ci_integration.test.js';

async function runAll() {
  console.log('\n--- running repo health checks ---\n');
  try {
    await pf();
    await ai();
    await sec();
    await ci();
    console.log('\nALL CHECKS PASSED — repository is safe to push/deploy\n');
    process.exit(0);
  } catch (err) {
    console.error('\nREPO CHECKS FAILED:\n', err.message || err);
    process.exit(2);
  }
}

runAll();
