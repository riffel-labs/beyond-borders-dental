// Page weight and "one file per page" check (standards/performance.md).
// Run after `npm run build`:  npm run check:pages
// Fails the build on: a page over the hard limit, a photo over budget, any external
// file (stylesheet, script, font from another site), JavaScript on the live
// site, a font budget overrun, a broken internal link, or a redirect that
// points at a page that doesn't exist.
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const GOAL_KB = 50;   // every page should be under this (uncompressed HTML, CSS included)
const HARD_KB = 75;   // the build fails above this
const FONT_FILES_MAX = 2;
const FONT_KB_MAX = 24; // all font files together
const DIST = 'dist';
const ENV = process.env.SITE_ENV ?? 'preview';

async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await files(p)));
    else out.push(p);
  }
  return out;
}

const all = await files(DIST);
const pages = all.filter((f) => f.endsWith('.html'));
const errors = [];
const warnings = [];
const rows = [];

// Photo budget: standards/images.md.
const PHOTOS_MAX = 6;
const PHOTO_KB_MAX = 150;      // biggest version of one photo
const PAGE_PHOTO_KB_MAX = 300; // all photos on one page, biggest versions
async function checkPhotos(page, html) {
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  if (imgs.length > PHOTOS_MAX) errors.push(`${page}: ${imgs.length} photos; the limit is ${PHOTOS_MAX} per page`);
  let total = 0;
  for (const tag of imgs) {
    const id = tag.match(/data-photo="([^"]+)"/)?.[1];
    if (!id) { errors.push(`${page}: has an image that doesn't use the Photo component: ${tag.slice(0, 80)}`); continue; }
    if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) errors.push(`${page}: photo ${id} has no width and height`);
    const urls = [tag.match(/\ssrc="([^"]+)"/)?.[1], ...(tag.match(/srcset="([^"]+)"/)?.[1] ?? '').split(',').map((s) => s.trim().split(' ')[0])].filter(Boolean);
    let max = 0;
    for (const u of urls) {
      if (!/^\/_astro\/[^"]+\.webp$/.test(u) || !existsSync(join(DIST, u))) errors.push(`${page}: photo ${id} loads ${u}, which isn't one of our own resized files`);
      else max = Math.max(max, (await stat(join(DIST, u))).size / 1024);
    }
    if (max > PHOTO_KB_MAX) errors.push(`${page}: photo ${id} is ${max.toFixed(0)} KB; the limit is ${PHOTO_KB_MAX} KB. Use a simpler or cropped photo`);
    total += max;
  }
  if (total > PAGE_PHOTO_KB_MAX) errors.push(`${page}: photos total ${total.toFixed(0)} KB; the limit is ${PAGE_PHOTO_KB_MAX} KB per page`);
}

const pageFor = (href) => {
  const path = href.split('#')[0].split('?')[0];
  if (path === '/' || path === '') return join(DIST, 'index.html');
  const clean = path.replace(/\/$/, '');
  for (const c of [`${clean}.html`, `${clean}/index.html`, clean]) if (existsSync(join(DIST, c))) return join(DIST, c);
  return null;
};

for (const file of pages) {
  const page = relative(DIST, file);
  const html = await readFile(file, 'utf8');
  const bytes = Buffer.byteLength(html);
  const kb = bytes / 1024;
  rows.push({ page, kb, gz: gzipSync(html, { level: 9 }).length / 1024, br: brotliCompressSync(html).length / 1024 });
  if (kb > HARD_KB) errors.push(`${page}: ${kb.toFixed(1)} KB is over the ${HARD_KB} KB hard limit`);
  else if (kb > GOAL_KB) warnings.push(`${page}: ${kb.toFixed(1)} KB is over the ${GOAL_KB} KB goal`);

  // The one allowed graphic is the inline logo mark (<svg class="mark">, about 3.5 KB):
  // it is part of the page, not a download. See standards/performance.md.
  const svgs = html.match(/<svg\b[^>]*>/gi) ?? [];
  const otherSvg = svgs.filter((t) => !/class="?mark"?/.test(t));
  if (otherSvg.length || svgs.length > 1) errors.push(`${page}: has an SVG other than the one inline logo mark`);
  if (/<(picture|video|audio|iframe|canvas|object|embed)\b/i.test(html)) errors.push(`${page}: has embedded media (video, map, widget...). Only photos are allowed`);
  await checkPhotos(page, html);
  if (/<link[^>]+rel="?stylesheet/i.test(html)) errors.push(`${page}: links an external stylesheet (CSS must be inlined)`);
  if (/<script[^>]+\bsrc=/i.test(html)) errors.push(`${page}: loads a script file`);
  for (const m of html.matchAll(/<(?:link|script|img|source)\b[^>]*\b(?:href|src)="(https?:)?\/\/[^"]+"/gi))
    if (!/rel="canonical"/.test(m[0])) errors.push(`${page}: requests a file from another site: ${m[0].slice(0, 90)}`);
  for (const m of html.matchAll(/url\(([^)]+)\)/g)) {
    const u = m[1].replace(/["']/g, '');
    if (!/^\/_astro\/[\w.-]+\.woff2$/.test(u)) errors.push(`${page}: CSS loads something other than our own font: ${u}`);
  }
  const scripts = [...html.matchAll(/<script\b([^>]*)>/gi)].filter((m) => !/application\/ld\+json/.test(m[1]));
  const extra = scripts.filter((m) => !/\bid="ga"/.test(m[1])); // Google Analytics, launched site only
  if (ENV !== 'qa' && extra.length) errors.push(`${page}: has JavaScript (only the QA theme picker and Google Analytics are allowed)`);
  if (scripts.length - extra.length > 1) errors.push(`${page}: loads Google Analytics more than once`);

  for (const m of html.matchAll(/\shref="(\/[^"]*)"/g)) {
    const href = m[1];
    if (href.startsWith('//')) continue;
    if (!pageFor(href)) errors.push(`${page}: broken link to ${href}`);
    else if (href.length > 1 && /\/(#|$)/.test(href)) errors.push(`${page}: link ${href} has a trailing slash (use ${href.replace(/\/(?=#|$)/, '')})`);
  }
}

const fonts = all.filter((f) => /\.(woff2?|ttf|otf)$/.test(f));
let fontBytes = 0;
for (const f of fonts) fontBytes += (await stat(f)).size;
if (fonts.length > FONT_FILES_MAX) errors.push(`${fonts.length} font files; the budget is ${FONT_FILES_MAX}`);
if (fontBytes / 1024 > FONT_KB_MAX) errors.push(`fonts total ${(fontBytes / 1024).toFixed(1)} KB; the budget is ${FONT_KB_MAX} KB`);

if (existsSync(join(DIST, '_redirects'))) {
  for (const line of readFileSync(join(DIST, '_redirects'), 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [from, to] = line.split(/\s+/);
    if (!pageFor(to)) errors.push(`_redirects: ${from} points at ${to}, which is not a page`);
    if (!from.endsWith('/') && pageFor(from)) errors.push(`_redirects: ${from} is also a real page`);
  }
}

rows.sort((a, b) => b.kb - a.kb);
const avg = rows.reduce((s, r) => s + r.kb, 0) / rows.length;
console.log(`Page weight (uncompressed HTML with CSS / gzip / brotli). Goal ${GOAL_KB} KB, hard limit ${HARD_KB} KB.`);
for (const r of rows.slice(0, 5)) console.log(`  ${r.kb.toFixed(1).padStart(5)} KB  ${r.gz.toFixed(1).padStart(4)} gz  ${r.br.toFixed(1).padStart(4)} br  ${r.page}`);
console.log(`  ... ${rows.length} pages, average ${avg.toFixed(1)} KB, smallest ${rows.at(-1).kb.toFixed(1)} KB`);
console.log(`Fonts: ${fonts.length} files, ${(fontBytes / 1024).toFixed(1)} KB total, downloaded once and cached for a year.`);
for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nPage check failed: ${errors.length} problem(s). See standards/performance.md.`);
  process.exit(1);
}
console.log('Page check passed.');
