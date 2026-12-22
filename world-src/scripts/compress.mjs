#!/usr/bin/env node
/**
 * Asset compression pipeline (GPU-friendly), inspired by the idea in Bruno Simon's
 * folio build notes — own implementation.
 *
 *  - GLB models  -> compress embedded textures to KTX2 / ETC1S via `gltf-transform`
 *  - loose PNG/JPG textures -> KTX2 via KTX-Software `toktx`
 *  - UI images   -> WebP (requires `cwebp` or sharp)
 *
 * Originals are preserved; compressed copies get a `.ktx2` / `-compressed.glb` suffix.
 * If a tool isn't installed, this script explains how to get it and skips that step
 * (so `npm run compress` never hard-fails a build).
 *
 * Tools:
 *   npm i -D @gltf-transform/cli            # gltf-transform
 *   https://github.com/KhronosGroup/KTX-Software   # provides `toktx`
 */
import { execSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const STATIC = join(ROOT, 'static');

function has(cmd) {
  try { execSync(process.platform === 'win32' ? `where ${cmd}` : `command -v ${cmd}`, { stdio: 'ignore' }); return true; }
  catch { return false; }
}
function walk(dir, out = []) {
  let entries = [];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const gltf = has('gltf-transform');
const toktx = has('toktx');
const cwebp = has('cwebp');

console.log('[compress] static/ =', STATIC);
console.log('[compress] gltf-transform:', gltf, '| toktx:', toktx, '| cwebp:', cwebp);

const files = walk(STATIC);
let did = 0;

for (const f of files) {
  const ext = extname(f).toLowerCase();
  if (ext === '.glb' && !f.includes('-compressed')) {
    const out = f.replace(/\.glb$/i, '-compressed.glb');
    if (gltf) {
      try { execSync(`gltf-transform etc1s "${f}" "${out}" --quality 255`, { stdio: 'inherit' }); did++; }
      catch (e) { console.warn('[compress] gltf-transform failed on', f, e.message); }
    }
  } else if ((ext === '.png' || ext === '.jpg' || ext === '.jpeg') && !f.includes('ui.')) {
    const out = f.replace(/\.(png|jpe?g)$/i, '.ktx2');
    if (toktx) {
      try { execSync(`toktx --encode etc1s --qlevel 255 "${out}" "${f}"`, { stdio: 'inherit' }); did++; }
      catch (e) { console.warn('[compress] toktx failed on', f, e.message); }
    }
  } else if ((ext === '.png' || ext === '.jpg' || ext === '.jpeg') && f.includes('ui.')) {
    const out = f.replace(/\.(png|jpe?g)$/i, '.webp');
    if (cwebp) {
      try { execSync(`cwebp -q 82 "${f}" -o "${out}"`, { stdio: 'inherit' }); did++; }
      catch (e) { console.warn('[compress] cwebp failed on', f, e.message); }
    }
  }
}

if (!gltf && !toktx && !cwebp) {
  console.log('\n[compress] No compression tools found — nothing to do.');
  console.log('  Install when you have real assets:');
  console.log('    npm i -D @gltf-transform/cli');
  console.log('    KTX-Software (toktx): https://github.com/KhronosGroup/KTX-Software');
  console.log('    cwebp (WebP) or sharp for UI images');
} else {
  console.log(`\n[compress] done — ${did} file(s) processed. Originals preserved.`);
}
