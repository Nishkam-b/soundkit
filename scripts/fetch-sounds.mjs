// Downloads every soundboard clip listed in src/soundboard/manifest.ts from the
// Lots of Sounds free CC0 sample API into public/sounds/. Files that already
// exist are skipped, so it is safe to run on every build.
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = readFileSync(join(root, 'src/soundboard/manifest.ts'), 'utf8');
const ids = [...manifest.matchAll(/\['(\d+)',\s*'/g)].map((m) => m[1]);
const outDir = join(root, 'public/sounds');
mkdirSync(outDir, { recursive: true });

const API = 'https://api.lotsofsounds.com/api/v1/sounds/sample';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWithRetry(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      console.warn(`  ${res.status} for ${url.split('?')[0]}`);
    } catch (e) {
      console.warn(`  ${e.message}`);
    }
    await sleep(1500 * (i + 1));
  }
  throw new Error(`failed: ${url.split('?')[0]}`);
}

let fetched = 0;
const failed = [];
for (const id of ids) {
  const file = join(outDir, `fs-${id}.mp3`);
  if (existsSync(file) && statSync(file).size > 1000) continue;
  try {
    const meta = await (await getWithRetry(`${API}/fs-${id}/stream`)).json();
    const audio = await getWithRetry(meta.data.stream_url);
    writeFileSync(file, Buffer.from(await audio.arrayBuffer()));
    fetched++;
    console.log(`ok fs-${id}`);
  } catch (e) {
    failed.push(id);
    console.error(`FAILED fs-${id}: ${e.message}`);
  }
}
console.log(`${ids.length} sounds in manifest, ${fetched} downloaded, ${failed.length} failed`);
if (failed.length) process.exit(1);
