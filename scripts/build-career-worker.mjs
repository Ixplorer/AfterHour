import fs from 'node:fs/promises';
import path from 'node:path';

const dist = 'dist';
const typ = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
};

const assets = Object.create(null);

async function add(dir) {
  const entries = (await fs.readdir(dir, {withFileTypes: true})).sort((a, b) => a.name.localeCompare(b.name));
  for (const f of entries) {
    if (f.name.startsWith('.') || f.name === 'server' || f.name === 'drizzle') continue;
    const full = path.join(dir, f.name);
    if (f.isDirectory()) {
      await add(full);
    } else if (typ[path.extname(full)]) {
      const route = '/' + path.relative(dist, full).split(path.sep).join('/');
      assets[route] = [typ[path.extname(full)], (await fs.readFile(full)).toString('base64')];
    }
  }
}

await add(dist);

const schema = (await fs.readFile('dist/saveSchema.mjs', 'utf8')).replaceAll(/^export /gm, '');
const careerApi = (await fs.readFile('worker/careerApi.mjs', 'utf8'))
  .replace(/^import .*\r?\n/gm, '')
  .replaceAll(/^export /gm, '');
const worker = (await fs.readFile('worker/index.mjs', 'utf8')).replace(/^import .*\r?\n/gm, '');

await fs.mkdir('dist/server', {recursive: true});

try {
  await fs.access('.openai/hosting.json');
  await fs.mkdir('dist/.openai', {recursive: true});
  await fs.copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
} catch {
  // Optional platform hosting manifest; not required for local PC or self-hosted builds.
}

await fs.cp('drizzle', 'dist/server/drizzle', {recursive: true});
await fs.cp('drizzle', 'dist/drizzle', {recursive: true});
await fs.writeFile(
  'dist/server/index.js',
  `const assets=Object.assign(Object.create(null),${JSON.stringify(assets)});\n${schema}\n${careerApi}\n${worker}`
);
console.log('Packaged', Object.keys(assets).length, 'Abuja game assets with the sign-in and save API.');
