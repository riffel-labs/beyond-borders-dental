// Page quality check (standards/content.md, images.md). After a build:
//   npm run check:content
// Two kinds of result:
//   error     A technical or search mistake a visitor or Terri wouldn't see
//             happening. Claude fixes it. Advice: it never stops publishing.
//   heads-up  A judgment call. Claude explains it to
//             Terri in plain words, and she decides.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { BASELINE, readSite, redirects, sentences, text } from './pages-info.mjs';

const errors = [];
const notes = [];
const pages = readSite();
const before = JSON.parse(readFileSync(BASELINE, 'utf8'));
const contact = readFileSync('src/data/content.ts', 'utf8');
const PHONE = contact.match(/phoneHref: 'tel:\+1(\d{10})'/)?.[1];
const EMAIL = contact.match(/\bemail: '([^']+)'/)?.[1];
if (!PHONE || !EMAIL) errors.push('src/data/content.ts: the phone number or email in CONTACT is missing or malformed');

// ---------- Wording worth a second thought ----------
const CLAIMS = [
  [/(?<!\b(not|never|isn't|aren't) )\bguaranteed\b|\b(we|I) (\w+ly |also |can |will )?guarantee\b/i, 'promises a result'],
  [/\bpain[- ]?(less|free)\b|\b(risk|worry)[- ]free\b|\b(no|zero) risks?\b|\b(100%|completely|totally|perfectly|absolutely) (safe|successful)|\bmiracle\b/i, 'a medical promise; Google holds health pages to a higher bar'],
  [/\b(best|top|#1|number one|finest|world[- ]class|leading) (dentists?|clinics?|dental (care|clinics?|work|offices?))\b/i, "a claim we can't prove"],
  [/\bsav(e|es|ing|ings)\b[^.?!]{0,25}\d+ ?%/i, 'a savings figure is stronger with a source link'],
  [/\b(Dr|Dra)\b\.? [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/, 'names a dentist, which the business has avoided so far'],
];

// ---------- 1. Pages ----------
const linked = new Set();
const STOP = new Set('the a an and or of to in on for with is are be it you your we our at by from as that this can if not'.split(' '));
const longPages = ['guides', 'treatments', 'cities'].flatMap((c) => readdirSync(`src/content/${c}`).filter((f) => f.endsWith('.md')).map((f) => (c === 'guides' ? '/guides/' : '/') + f.slice(0, -3)));
const runs = [];
for (const [path, { html, main, facts }] of pages) {
  const err = (m) => errors.push(`${path}: ${m}`);
  const note = (m) => notes.push(`${path}: ${m}`);
  const t = text(main);

  // Markup Google and screen readers rely on.
  let last = 0;
  for (const m of main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const h = text(m[2]);
    if (!h) err('an empty heading');
    if (last && +m[1] > last + 1) err(`heading "${h}" skips a level (h${last} to h${m[1]})`);
    if (h.length > 90) note(`long heading (${h.length} characters): "${h.slice(0, 50)}..."`);
    last = +m[1];
  }
  for (const m of main.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const l = text(m[1]);
    if (!l && !/aria-label=/.test(m[0])) err('a link with no text');
    if (/^(click here|here|read more|learn more|more|this page|link)[.!]?$/i.test(l)) err(`link text "${l}" doesn't say where it goes; Google uses link text to understand pages`);
  }
  for (const m of html.matchAll(/href="(tel|sms|mailto):([^"?]+)|href="https?:\/\/(wa\.me|api\.whatsapp\.com)\/([^"?]*)/gi)) {
    const v = decodeURIComponent(m[2] ?? m[4]);
    if (m[1]?.toLowerCase() === 'mailto' ? v.toLowerCase() !== EMAIL : v.replace(/\D/g, '').replace(/^1/, '') !== PHONE) err(`a contact link goes to "${v}", but the site's contact details are ${PHONE} and ${EMAIL} (CONTACT in src/data/content.ts)`);
  }

  // Search.
  for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/gi)) if (m[1] !== path) linked.add(m[1]);
  const w = t.toLowerCase().match(/[a-z0-9áéíóúñ'-]+/g) ?? [];
  const seen = new Map();
  w.forEach((x, i) => { const y = w[i + 1]; if (y && !STOP.has(x) && !STOP.has(y)) seen.set(`${x} ${y}`, (seen.get(`${x} ${y}`) ?? 0) + 1); });
  const top = [...seen].sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] > 8 && (top[1] * 2) / w.length > 0.05) err(`"${top[0]}" appears ${top[1]} times; Google treats keyword stuffing as spam`);
  if (longPages.includes(path)) {
    if (w.length < 250) note(`only ${w.length} words; very short pages rarely rank`);
    runs.push([path, new Set(w.slice(0, -7).map((_, i) => w.slice(i, i + 8).join(' ')))]);
  }
  const was = before[path];
  if (was) {
    if (facts.title !== was.title) note(`Google title changed from "${was.title}" to "${facts.title}". It's the strongest signal for what this page ranks for`);
    if (facts.h1 !== was.h1) note(`main heading changed from "${was.h1}" to "${facts.h1}"`);
    if (facts.words < was.words * 0.7) note(`cut from ${was.words} to ${facts.words} words; it may lose searches the old text answered`);
  }

  // Judgment calls.
  const body = `${sentences(html.replace(/<head[\s\S]*?<\/head>/i, ''))} . ${facts.title}`;
  for (const [re, why] of CLAIMS) { const m = body.match(re); if (m) note(`"${m[0]}": ${why}`); }
  if (!/paid by our partner clinics/i.test(body)) note('doesn\'t say we\'re paid by our partner clinics');
  if (/<form\b/i.test(html)) note('has a form. This site can\'t receive forms, and health details need privacy protection');
  const blocks = [...main.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => text(m[2])).filter((x) => x.split(' ').length > 110);
  if (blocks.length) note(`${blocks.length} very long paragraph(s), hard to read on a phone: "${blocks[0].slice(0, 40)}..."`);
  if (/(\b[A-Z]{2,}\b[ ,.!-]*){4,}/.test(t) || /!!/.test(t) || /[\u{1F000}-\u{1FAFF}]/u.test(main)) note('uses all capitals, "!!" or emoji, which reads less trustworthy on a health site');
}
for (const p of pages.keys()) if (p !== '/' && !linked.has(p)) errors.push(`${p}: no other page links here, so visitors and Google won't find it`);

const forwarded = redirects();
for (const a of Object.keys(before)) if (!pages.has(a) && !forwarded.has(a)) errors.push(`${a}: this page was removed or renamed without a redirect, so its Google ranking and old links would be lost. Add one to seo/redirect-map.csv and run npm run redirects`);
const fresh = [...pages.keys()].filter((p) => !before[p]);
if (fresh.length > 5) notes.push(`${fresh.length} new pages at once. Google can treat mass-made pages as spam; a few good ones do better`);

for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) {
  const [a, A] = runs[i], [b, B] = runs[j];
  let same = 0;
  for (const r of A) if (B.has(r)) same++;
  const share = same / Math.max(1, Math.min(A.size, B.size));
  const msg = `${a} and ${b} are ${(share * 100).toFixed(0)}% the same text`;
  if (share > 0.6) errors.push(`${msg}. Google treats near-copies as spam (limit 60%)`);
  else if (share > 0.45) notes.push(`${msg}; the more different, the better both rank`);
}

// ---------- 2. Source files ----------
// Tracked files plus new ones not yet committed (respects .gitignore).
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0').filter((f) => f && existsSync(f));
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{30,}|\bgithub_pat_\w{30,}|\bsk-[\w-]{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{35}\b|\bxox[abp]-[\w-]{10,}|(password|api[_-]?key|api[_-]?token|secret)["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i;
const MEDIA_OK = new Set(['public/favicon.ico', 'public/favicon.svg', 'src/assets/fonts/atkinson-400.woff2', 'src/assets/fonts/atkinson-700.woff2']);
const photos = [];
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f)) errors.push(`${f}: settings files with passwords must never be in this public repo`);
  if (/^src\/assets\/photos\/[^/]+\.(jpg|webp)$/.test(f)) { photos.push(f); continue; }
  if (/\.(jpe?g|png|gif|webp|avif|heic|svg|ico|bmp|tiff?|mp4|mov|webm|mp3|pdf|docx?|xlsx?|pptx?|zip|dcm|woff2?|ttf|otf)$/i.test(f)) {
    if (!MEDIA_OK.has(f)) errors.push(`${f}: this file type would be sent to visitors as is. Photos go through npm run photo:add; put a document's text on a page`);
    continue;
  }
  if (statSync(f).size > 1024 * 1024) { errors.push(`${f}: over 1 MB`); continue; }
  const s = readFileSync(f, 'utf8');
  const hit = s.match(SECRET);
  if (hit && f !== 'scripts/check-content.mjs') errors.push(`${f}: looks like a password or key ("${hit[0].slice(0, 12)}..."). This repo is public: remove it and tell Jason`);
  if (/^src\/pages\/.*\.astro$/.test(f)) {
    if (/<style\b|\sstyle=|<img\b|<font\b|<center\b|#[0-9a-f]{3,8}\b(?=["';\s])/i.test(s)) errors.push(`${f}: has one-off styling, colors or a raw image. Add styles to src/styles/site.css with the theme colors, and photos with the Photo component`);
    if (/\bnoindex\b/.test(s) && !f.includes('[slug]')) errors.push(`${f}: "noindex" would hide this page from Google`);
  }
  if (/^src\/content\/.*\.md$/.test(f)) {
    const m = s.match(/<\/?[a-z][a-z0-9]*(\s[^>]*)?>/i) ?? s.match(/!\[/);
    if (m) errors.push(`${f}: contains "${m[0]}". Pasted HTML and raw images break the markup; use plain Markdown and "photo:"`);
  }
}

// ---------- 3. Photos ----------
const reg = JSON.parse(readFileSync('src/assets/photos/photos.json', 'utf8'));
const used = new Set();
for (const [id, p] of Object.entries(reg)) {
  const e = (m) => errors.push(`photo ${id}: ${m}`);
  used.add(`src/assets/photos/${p.file}`);
  if (!photos.includes(`src/assets/photos/${p.file}`)) e(`file ${p.file} is missing`);
  if (typeof p.alt !== 'string' || p.alt.length < 15 || p.alt.length > 150) e('needs a description (alt) of 15 to 150 characters, for Google and screen readers');
  else if (/^(image|photo|picture) of/i.test(p.alt)) e('the description should say what it shows, without "photo of"');
}
for (const f of photos) {
  if (!used.has(f)) errors.push(`${f}: has no description in photos.json`);
  const m = await sharp(f).metadata();
  if (m.exif || m.xmp || m.iptc) errors.push(`${f}: still has hidden data (may include GPS location). Add photos with npm run photo:add`);
  if (Math.max(m.width, m.height) > 1600 || statSync(f).size > 800 * 1024) errors.push(`${f}: too big. Add photos with npm run photo:add`);
}

if (notes.length) console.log(`${notes.map((n) => `heads-up: ${n}`).join('\n')}\n(Heads-ups never stop a change. Claude: explain them to Terri in a sentence each, and let her decide.)\n`);
if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nContent check failed: ${errors.length} problem(s). See standards/content.md and images.md.`);
  process.exit(1);
}
console.log(`Content check passed (${pages.size} pages, ${photos.length} photos, ${notes.length} heads-ups).`);
