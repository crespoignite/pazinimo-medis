// Makes the responsive WebP versions of every photo in public/photos and writes src/data/images.json.
// Run `npm run images` after you add or replace a photo, then commit public/img and images.json.
// Photo.astro and Img.astro read the manifest, so pages keep pointing at the original /photos/... path.
import { readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/photos';
const OUT = 'public/img';
const WIDTHS = [480, 860, 1400, 2200];
const NEWS_WIDTHS = [480, 860]; // article pictures are never shown larger than this

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.(jpe?g|png|webp)$/i.test(e.name)) out.push(p);
  }
  return out;
}

const manifest = {};
for (const file of (await walk(ROOT)).sort()) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const stem = rel.replace(/\.\w+$/, '');
  const { width, height } = await sharp(file).metadata();
  // One file per target width, never larger than the source.
  const widths = [...new Set((rel.startsWith('news/') ? NEWS_WIDTHS : WIDTHS).map((w) => Math.min(w, width)))];
  for (const w of widths) {
    const to = path.join(OUT, `${stem}-${w}.webp`);
    await mkdir(path.dirname(to), { recursive: true });
    const fresh = await stat(to).then(async (s) => s.mtimeMs > (await stat(file)).mtimeMs, () => false);
    if (!fresh) await sharp(file).resize(w).webp({ quality: w > 1400 ? 68 : 74, effort: 5 }).toFile(to);
  }
  manifest[`/photos/${rel}`] = { w: width, h: height, s: widths };
}
await writeFile('src/data/images.json', JSON.stringify(manifest, null, 0).replace(/\},/g, '},\n') + '\n');
console.log(`${Object.keys(manifest).length} photos`);
