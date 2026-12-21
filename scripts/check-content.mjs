// Content guardrails (standards/content.md, images.md, editing.md).
// Run after `npm run build`:  npm run check:content
// Everything here fails the build. This file is locked to Jason: if a rule
// blocks something reasonable, ask him. Never loosen a rule to get a pass.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const DIST = 'dist';
const PHONE = '7209548905';
const EMAIL = 'ask@beyondbordersdental.com';
const MIN_WORDS = 250;     // guides, treatments, cities
const MAX_NEW_PAGES = 5;   // pages not yet in seo/locked-addresses.txt
const MAX_OVERLAP = 0.45;  // share of a page's 8-word runs found on one other page
const errors = [];

// ---------- 1. Built pages ----------
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
// Block tags become a full stop's worth of space; inline tags vanish, so <b>pain</b>less is still caught.
const text = (h) => decode(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(strong|b|em|i|span|a|time|abbr)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' '))
  .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

// Same, but every block ends its own sentence, so a heading never runs into the text before it.
const sentences = (h) => text(h.replace(/<\/(h[1-6]|p|li|td|th|div|summary|dt|dd|title)>/gi, ' . $&'));

// [pattern, why]. Checked in the page text, search title, search description.
const CLAIMS = [
  [/(?<!\b(not|never|isn't|aren't) )\bguaranteed\b/i, 'promises a result'],
  [/\b(we|I) (\w+ly |also |can |will )?guarantee\b|\bour (\w+ )?guarantees?\b/i, 'we never guarantee anything; the clinic gives the guarantee'],
  [/\bpain[- ]?(less|free)\b/i, 'medical promise'],
  [/\b(risk|worry)[- ]free\b|\bno risks?\b|\bzero risk\b/i, 'medical promise'],
  [/\b(100%|completely|totally|perfectly|absolutely) (safe|successful|satisf\w+)/i, 'medical promise'],
  [/\b(success rate|permanent (fix|solution)|miracle|last(s)? (a lifetime|forever))\b/i, 'medical claim'],
  [/\b(best|top|#1|number one|finest|world[- ]class|leading) (dentists?|clinics?|dental (care|clinics?|work|offices?))\b/i, "a ranking we can't prove"],
  [/\b(act now|hurry|limited time|today only|don't miss out|last chance|special offer)\b/i, 'pressure selling'],
  [/\bsav(e|es|ing|ings)\b[^.?!]{0,25}\d+ ?%|\d+ ?% (off|less|cheaper|savings?|lower)\b/i, 'a savings percentage needs a source and Jason'],
  [/\b(lowest|cheapest) prices?\b/i, "a price claim we can't prove"],
  [/\b(Dr|Dra|Doctor)\b\.? (?!who|and|or)[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/, 'names a dentist'],
  [/[A-Z][a-z]+,? (D\.?D\.?S|D\.?M\.?D)\b/, 'names a dentist'],
];

// Reviewed exceptions: [page, exact words]. Jason adds these.
const ALLOWED = [
  ['/guides/forbes-feature', '80% less'], // reported from the linked Forbes article
];

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const info = new Map();
for (const file of pages) {
  const path = '/' + relative(DIST, file).replace(/\.html$/, '').replace(/^index$/, '');
  const html = readFileSync(file, 'utf8');
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  const err = (m) => errors.push(`${path}: ${m}`);
  info.set(path, { main, words: text(main).toLowerCase().match(/[a-z0-9áéíóúñ'$,.-]+/g) ?? [] });

  const head = [html.match(/<title>([^<]*)/i)?.[1], html.match(/<meta name="description" content="([^"]*)"/i)?.[1]].map((s) => decode(s ?? '')).join('. ');
  const body = `${sentences(html.replace(/<head[\s\S]*?<\/head>/i, ''))} . ${head}`.replace(/[’‘]/g, "'");
  for (const [re, why] of CLAIMS) { const m = body.match(re); if (m && !ALLOWED.some(([p, w]) => p === path && w === m[0])) err(`"${m[0]}": ${why}`); }

  for (const m of html.matchAll(/href="(tel|sms|mailto):([^"?]+)|href="https?:\/\/(wa\.me|api\.whatsapp\.com)\/([^"?]*)/gi)) {
    const v = decodeURIComponent(m[2] ?? m[4]);
    if (m[1]?.toLowerCase() === 'mailto' ? v.toLowerCase() !== EMAIL : v.replace(/\D/g, '').replace(/^1/, '') !== PHONE) err(`contact link goes to "${v}", not our phone or email`);
  }
  for (const m of body.matchAll(/(?<![\d$,.-])\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}(?![\d-])/g)) if (m[0].replace(/\D/g, '') !== PHONE) err(`phone number ${m[0]} isn't ours`);
  for (const m of body.matchAll(/[\w.+-]+@[\w-]+\.[\w.]*\w/g)) if (m[0].toLowerCase() !== EMAIL) err(`email address ${m[0]} isn't ours`);

  if (!/paid by our partner clinics/i.test(body)) err('the "we\'re paid by our partner clinics" disclosure is missing');
  if (/\$\d/.test(text(main)) && !/in Mexico/i.test(text(main))) err('shows prices without saying "in Mexico"');
  if (/<form\b/i.test(html) || /<(input|textarea|select)\b/i.test(main)) err('has a form. Contact is by phone, email or WhatsApp only');

  for (const m of main.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi))
    if (/^(click here|here|read more|learn more|more|this page|link)[.!]?$/i.test(text(m[1]))) err(`link text "${text(m[1])}" doesn't say where it goes`);
  let last = 0;
  for (const m of main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    if (last && +m[1] > last + 1) err(`heading "${text(m[2])}" skips a level (h${last} to h${m[1]})`);
    last = +m[1];
  }
}

// Quotes may only repeat what is on the reviews page, which Jason approves.
const quotes = (h) => [...h.matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi)].map((m) => text(m[1]));
const approved = new Set(quotes(info.get('/reviews')?.main ?? ''));
for (const [path, { main }] of info) for (const q of quotes(main)) if (!approved.has(q)) errors.push(`${path}: quote "${q.slice(0, 60)}" isn't on the reviews page`);

// ---------- 2. Addresses, thin pages, copied pages ----------
const locked = readFileSync('seo/locked-addresses.txt', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const redirected = new Set(readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.split(/\s+/)[0]));
for (const a of locked) if (!info.has(a) && !redirected.has(a)) errors.push(`${a}: this page was removed or renamed with no redirect. Google and old links still point there`);
const fresh = [...info.keys()].filter((p) => p !== '/404' && !locked.includes(p));
if (fresh.length > MAX_NEW_PAGES) errors.push(`${fresh.length} new pages at once (limit ${MAX_NEW_PAGES}): ${fresh.join(', ')}. Google treats mass-made pages as spam; Jason adds finished ones to seo/locked-addresses.txt`);
if (fresh.length) console.log(`New pages, not yet locked: ${fresh.join(', ')}`);

const longPages = ['guides', 'treatments', 'cities'].flatMap((c) => readdirSync(`src/content/${c}`).filter((f) => f.endsWith('.md')).map((f) => (c === 'guides' ? '/guides/' : '/') + f.slice(0, -3)));
const runs = new Map();
for (const p of longPages) {
  const w = info.get(p)?.words;
  if (!w) continue;
  if (w.length < MIN_WORDS) errors.push(`${p}: only ${w.length} words; thin pages hurt the whole site in Google (minimum ${MIN_WORDS})`);
  runs.set(p, new Set(w.slice(0, -7).map((_, i) => w.slice(i, i + 8).join(' '))));
}
let worst = [0, ''];
const list = [...runs];
for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
  const [a, A] = list[i], [b, B] = list[j];
  let same = 0;
  for (const r of A) if (B.has(r)) same++;
  const share = same / Math.max(1, Math.min(A.size, B.size));
  if (share > worst[0]) worst = [share, `${a} and ${b}`];
  if (share > MAX_OVERLAP) errors.push(`${a} and ${b} are ${(share * 100).toFixed(0)}% the same text. Google treats near-copies as spam (limit ${MAX_OVERLAP * 100}%)`);
}

// ---------- 3. Source files ----------
// Tracked files plus new ones not yet committed (respects .gitignore).
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0').filter((f) => f && existsSync(f));
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{30,}|\bgithub_pat_\w{30,}|\bsk-[\w-]{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{35}\b|\bxox[abp]-[\w-]{10,}|(password|api[_-]?key|api[_-]?token|secret)["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i;
const MEDIA_OK = new Set(['public/favicon.ico', 'public/favicon.svg', 'src/assets/fonts/atkinson-400.woff2', 'src/assets/fonts/atkinson-700.woff2']);
const photos = [];
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f)) errors.push(`${f}: settings files with passwords must never be in this public repo`);
  if (/^src\/assets\/photos\/[^/]+\.(jpg|webp)$/.test(f)) { photos.push(f); continue; }
  if (/\.(jpe?g|png|gif|webp|avif|heic|svg|ico|bmp|tiff?|mp4|mov|webm|mp3|pdf|docx?|xlsx?|pptx?|zip|dcm|woff2?|ttf|otf)$/i.test(f)) {
    if (!MEDIA_OK.has(f)) errors.push(`${f}: this kind of file isn't allowed here. Photos go in src/assets/photos/ through npm run photo:add`);
    continue;
  }
  if (statSync(f).size > 1024 * 1024) { errors.push(`${f}: over 1 MB`); continue; }
  const s = readFileSync(f, 'utf8');
  const hit = s.match(SECRET);
  if (hit && f !== 'scripts/check-content.mjs') errors.push(`${f}: looks like a password or key ("${hit[0].slice(0, 12)}..."). This repo is public: remove it and tell Jason`);
  if (/^src\/pages\/.*\.astro$/.test(f) && /<style\b|\sstyle=|<script\b|<img\b|#[0-9a-f]{3,8}\b(?=["';\s])/i.test(s)) errors.push(`${f}: has its own styling, colors, script or raw image. Pages use the shared styles only`);
  if (/^src\/content\/.*\.md$/.test(f)) {
    const m = s.match(/<\/?[a-z][a-z0-9]*(\s[^>]*)?>/i) ?? s.match(/!\[/);
    if (m) errors.push(`${f}: contains "${m[0]}". Content files are plain text: no HTML, no inline images`);
  }
}

// ---------- 4. Photos ----------
const reg = JSON.parse(readFileSync('src/assets/photos/photos.json', 'utf8'));
const SOURCES = ['terri', 'patient', 'clinic', 'stock'];
const used = new Set();
for (const [id, p] of Object.entries(reg)) {
  const e = (m) => errors.push(`photo ${id}: ${m}`);
  used.add(`src/assets/photos/${p.file}`);
  if (!photos.includes(`src/assets/photos/${p.file}`)) e(`file ${p.file} is missing`);
  if (typeof p.alt !== 'string' || p.alt.length < 15 || p.alt.length > 150) e('needs a description (alt) of 15 to 150 characters');
  else if (/^(image|photo|picture) of/i.test(p.alt)) e('the description should say what it shows, without "photo of"');
  if (!SOURCES.includes(p.source)) e(`source must be one of: ${SOURCES.join(', ')}`);
  if (p.permission !== true) e('permission must be true: Terri has confirmed we may publish it');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.confirmed ?? '')) e('needs the date permission was confirmed (YYYY-MM-DD)');
}
for (const f of photos) {
  if (!used.has(f)) errors.push(`${f}: not listed in photos.json, so nobody has confirmed permission`);
  const m = await sharp(f).metadata();
  if (m.exif || m.xmp || m.iptc) errors.push(`${f}: still has hidden data (may include GPS location). Add photos with npm run photo:add`);
  if (Math.max(m.width, m.height) > 1600 || statSync(f).size > 800 * 1024) errors.push(`${f}: too big. Add photos with npm run photo:add`);
}

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nContent check failed: ${errors.length} problem(s). See standards/content.md, images.md and editing.md.`);
  process.exit(1);
}
console.log(`Content check passed (${info.size} pages, ${photos.length} photos; most similar pages: ${worst[1]}, ${(worst[0] * 100).toFixed(0)}%).`);
