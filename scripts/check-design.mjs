// Design and SEO locks (standards/design.md). Run after a build:
//   npm run check:design
// Compares the built site with seo/locked-pages.json and checks that text
// stays easy to read. If Terri really wants a locked thing changed, run
// `npm run pages:lock`; the change then waits for Jason on GitHub.
import { readFileSync } from 'node:fs';
import { LOCK_FILE, readSite, text } from './pages-info.mjs';

const MAX_PARAGRAPH = 110;  // words in one paragraph or list item
const MAX_NO_HEADING = 600; // words before the next heading
const MAX_HEADING = 90;     // characters
const MAX_COLUMNS = 6;      // in a table
const MAX_CUT = 0.3;        // share of a page's words that may disappear at once
const MAX_PHRASE = 0.05;    // share of a page taken up by one two-word phrase
const errors = [];
const locked = JSON.parse(readFileSync(LOCK_FILE, 'utf8'));
const { pages, menu } = readSite();
const ask = "Needs Jason (npm run pages:lock, then his approval)";

if (menu !== locked.menu) errors.push(`the menu or footer links changed. ${ask}`);
for (const [path, was] of Object.entries(locked.pages)) {
  const now = pages.get(path)?.facts;
  if (!now) continue; // a removed page is reported by check:content
  if (now.title !== was.title) errors.push(`${path}: Google title changed from "${was.title}" to "${now.title}". ${ask}`);
  if (now.h1 !== was.h1) errors.push(`${path}: main heading changed from "${was.h1}" to "${now.h1}". ${ask}`);
  if (now.words < was.words * (1 - MAX_CUT)) errors.push(`${path}: cut from ${was.words} to ${now.words} words; losing that much can cost its place in Google. ${ask}`);
  if (was.layout !== undefined && now.layout !== was.layout) {
    const [a, b] = [was.layout.split(' '), (now.layout ?? '').split(' ')];
    const i = a.findIndex((x, n) => x !== b[n]);
    errors.push(`${path}: layout changed near "${(i < 0 ? b[a.length] : b[i] ?? a[i])}". ${ask}`);
  }
}

const linked = new Map();
const STOP = new Set('the a an and or of to in on for with is are be it you your we our at by from as that this can if not'.split(' '));
for (const [path, { html, main, facts }] of pages) {
  const err = (m) => errors.push(`${path}: ${m}`);
  if (!locked.pages[path] && facts.layout !== undefined) err(`new page with its own layout. New pages are guides, treatments or cities in src/content/. ${ask}`);
  for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/gi)) if (m[1] !== path) linked.set(m[1], true);
  const inside = new Set([...main.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/gi)].map((m) => m[1]).filter((h) => h !== path));
  if (inside.size < 2) err('links to fewer than 2 of our other pages');

  for (const m of main.matchAll(/<(p|li|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const t = text(m[2]); const n = t.split(' ').length;
    if (n > MAX_PARAGRAPH) err(`a ${n}-word block starting "${t.slice(0, 40)}..." is a wall of text (limit ${MAX_PARAGRAPH})`);
    if (m[1] === 'p' && n > 50 && !(path === '/guides/clearchoice-vs-mexico' && t.includes('trademark')) && /^\s*<(strong|b|em|i)\b[^>]*>(?:(?!<\/\1>)[\s\S])*<\/\1>\s*$/i.test(m[2])) err(`a whole paragraph is bold or italic: "${t.slice(0, 40)}..."`);
  }
  for (const m of main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const t = text(m[2]);
    if (!t) err('an empty heading');
    if (t.length > MAX_HEADING) err(`heading too long (${t.length} characters): "${t.slice(0, 50)}..."`);
  }
  for (const part of main.split(/<h[1-6]\b|<summary\b/i)) { const n = text(part).split(' ').length; if (n > MAX_NO_HEADING) err(`${n} words without a heading (limit ${MAX_NO_HEADING})`); }
  for (const m of main.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) { const n = (m[1].match(/<t[hd]\b/gi) ?? []).length; if (n > MAX_COLUMNS) { err(`a table has ${n} columns; it won't fit a phone (limit ${MAX_COLUMNS})`); break; } }

  const t = text(main);
  const caps = t.match(/(\b[A-Z]{2,}\b[ ,.!-]*){4,}/); if (caps) err(`shouting in capitals: "${caps[0].trim().slice(0, 40)}"`);
  const emoji = main.match(/[\u{1F000}-\u{1FAFF}\u{2B50}\u{2728}\u{2764}]/u); if (emoji) err(`emoji ${emoji[0]}`);
  if (/!!|\?!/.test(t) || (t.match(/!/g) ?? []).length > 3) err('too many exclamation marks (limit 3, never two in a row)');
  const w = t.toLowerCase().match(/[a-z0-9'-]+/g) ?? []; const seen = new Map();
  w.forEach((x, i) => { const y = w[i + 1]; if (y && !STOP.has(x) && !STOP.has(y)) seen.set(`${x} ${y}`, (seen.get(`${x} ${y}`) ?? 0) + 1); });
  const top = [...seen].sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] > 8 && (top[1] * 2) / w.length > MAX_PHRASE) err(`"${top[0]}" appears ${top[1]} times; Google treats keyword stuffing as spam`);
}
for (const path of pages.keys()) if (path !== '/' && !linked.has(path)) errors.push(`${path}: no other page links here, so visitors and Google won't find it`);

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nDesign check failed: ${errors.length} problem(s). See standards/design.md.`);
  process.exit(1);
}
console.log(`Design check passed (${pages.size} pages, layouts, menu and Google titles unchanged).`);
