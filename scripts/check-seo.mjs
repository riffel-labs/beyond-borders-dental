// Checks every built page in dist/ against standards/seo.md (section 2-4).
// Run after `npm run build`:  npm run check:seo
// Errors are advice (check-all.mjs). Warnings list known gaps from the
// "Not yet compliant" section of the standard.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const DIST = 'dist';
const SKIP = new Set(['404.html']);

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
   .replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const all = (html, re) => [...html.matchAll(re)];
const meta = (html, attr, name) => {
  const re = new RegExp(`<meta[^>]*${attr}="${name}"[^>]*>`, 'gi');
  return all(html, re).map((m) => decode((m[0].match(/content="([^"]*)"/i) || [])[1] ?? ''));
};

const errors = [];
const warnings = [];
const titles = new Map();
const descs = new Map();

for (const file of await htmlFiles(DIST)) {
  const page = relative(DIST, file);
  if (SKIP.has(page)) continue;
  const html = await readFile(file, 'utf8');
  const err = (m) => errors.push(`${page}: ${m}`);
  const warn = (m) => warnings.push(`${page}: ${m}`);

  if (!/<html[^>]*\blang="en"/i.test(html)) err('missing <html lang="en">');
  const vp = meta(html, 'name', 'viewport');
  if (vp.length !== 1 || !vp[0].includes('width=device-width')) err('missing or bad viewport');
  if (/user-scalable=no|maximum-scale=1(?!\d)/i.test(vp[0] ?? '')) err('viewport blocks zoom');

  const t = all(html, /<title>([^<]*)<\/title>/gi).map((m) => decode(m[1]));
  if (t.length !== 1) err(`needs exactly one <title> (found ${t.length})`);
  else {
    if (t[0].length < 20) err(`title too short (${t[0].length}): "${t[0]}". Say what the page is about`);
    if (t[0].length > 65) err(`title too long (${t[0].length} > 65): "${t[0]}"`);
    titles.set(t[0], [...(titles.get(t[0]) ?? []), page]);
  }

  const d = meta(html, 'name', 'description');
  if (d.length !== 1) err(`needs exactly one meta description (found ${d.length})`);
  else {
    if (d[0].length < 70 || d[0].length > 170)
      err(`description length ${d[0].length}, want about 120-160`);
    descs.set(d[0], [...(descs.get(d[0]) ?? []), page]);
  }

  const canon = all(html, /<link[^>]*rel="canonical"[^>]*>/gi);
  if (canon.length !== 1) err(`needs exactly one canonical (found ${canon.length})`);
  else {
    const href = canon[0][0].match(/href="([^"]*)"/)?.[1] ?? '';
    const want = '/' + page.replace(/\.html$/, '').replace(/^index$/, '');
    if (!/^https:\/\//.test(href) || new URL(href).pathname !== want) err(`canonical is "${href}", must be the page's own address (${want})`);
    if (meta(html, 'property', 'og:url')[0] !== href) err('og:url (sharing) differs from the canonical');
  }
  if (t[0] && meta(html, 'property', 'og:title')[0] !== t[0]) err('og:title (sharing) differs from the title');
  if (meta(html, 'property', 'og:description')[0] !== d[0]) err('og:description (sharing) differs from the description');

  for (const p of ['og:type', 'og:title', 'og:description', 'og:url', 'og:site_name'])
    if (meta(html, 'property', p).length !== 1) err(`missing ${p}`);
  if (meta(html, 'name', 'twitter:card').length !== 1) err('missing twitter:card');
  if (meta(html, 'property', 'og:image').length === 0) warn('no og:image (pending default share image)');

  const ld = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  if (ld.length === 0) err('no JSON-LD structured data');
  for (const m of ld) {
    try { JSON.parse(m[1]); } catch { err('JSON-LD does not parse'); }
  }
  const types = ld.map((m) => m[1]).join();
  if (!types.includes('"Organization"')) err('structured data has no Organization');
  if (page !== 'index.html' && !types.includes('"BreadcrumbList"')) err('structured data has no BreadcrumbList (pass crumbs to BaseLayout)');
  if (page.startsWith('guides/') && !types.includes('"Article"')) err('guide has no Article structured data');

  const h1 = all(html, /<h1[\s>]/gi).length;
  if (h1 !== 1) err(`needs exactly one <h1> (found ${h1})`);

  for (const img of all(html, /<img\b[^>]*>/gi))
    if (!/\balt="/i.test(img[0])) err(`image without alt: ${img[0].slice(0, 80)}`);
}

for (const [v, pages] of titles) if (pages.length > 1) errors.push(`duplicate title "${v}": ${pages.join(', ')}`);
for (const [, pages] of descs) if (pages.length > 1) errors.push(`duplicate description on: ${pages.join(', ')}`);

if (warnings.length) {
  const kinds = new Map();
  for (const w of warnings) { const k = w.split(': ').slice(1).join(': '); kinds.set(k, (kinds.get(k) ?? 0) + 1); }
  for (const [k, n] of kinds) console.warn(`warning: ${k} (${n} pages)`);
}
if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nSEO check failed: ${errors.length} problem(s). See standards/seo.md.`);
  process.exit(1);
}
console.log(`SEO check passed (${titles.size} pages).`);
