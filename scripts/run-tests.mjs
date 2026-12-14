import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

const entries = (await fs.readdir('.'))
  .filter(f => f === 'test.mjs' || f.endsWith('.test.mjs'))
  .sort((a, b) => a.localeCompare(b));

for (const file of entries) {
  console.log(`=== ${file} ===`);
  const res = spawnSync(process.execPath, [file], {stdio: 'inherit'});
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}
console.log(`All ${entries.length} test suites passed.`);
