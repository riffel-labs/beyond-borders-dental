// Prepares a photo for the site (standards/images.md): turns it upright,
// shrinks it, removes hidden data (GPS location, camera, date) and saves it in
// src/assets/photos/. Run BEFORE the photo is ever committed: the repo is
// public and its history is permanent.
//   npm run photo:add -- <path to photo> <short-id>
import sharp from 'sharp';
import { existsSync, statSync } from 'node:fs';

const [from, id] = process.argv.slice(2);
if (!from || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '')) {
  console.error('Usage: npm run photo:add -- <path to photo> <short-id-with-hyphens>');
  process.exit(1);
}
const to = `src/assets/photos/${id}.jpg`;
if (existsSync(to)) { console.error(`${to} already exists. Pick another id.`); process.exit(1); }
const { width = 0 } = await sharp(from).metadata();
if (width < 800) { console.error(`This photo is only ${width}px wide; it needs at least 800px or it will look blurry.`); process.exit(1); }
// sharp drops all metadata unless told to keep it; rotate() applies the phone's orientation first.
const out = await sharp(from).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(to);
console.log(`Saved ${to} (${out.width} x ${out.height}, ${(statSync(to).size / 1024).toFixed(0)} KB, hidden data removed).`);
console.log(`Now add "${id}" to src/assets/photos/photos.json (standards/images.md).`);
