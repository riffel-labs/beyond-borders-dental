// Reads the built site (dist/) for the check scripts.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export const BASELINE = 'seo/page-baseline.json';
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
/** Visible text. Inline tags vanish, so <b>pain</b>less still reads "painless". */
export const text = (h) => decode(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(strong|b|em|i|span|a|time|abbr)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' '))
  .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
/** Same, but every block ends its own sentence, so a heading never runs into the next line. */
export const sentences = (h) => text(h.replace(/<\/(h[1-6]|p|li|td|th|div|summary|dt|dd|title)>/gi, ' . $&'));
export const redirects = () => new Set(readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.split(/\s+/)[0]).filter((l) => l.startsWith('/')));

/** Address -> page, for every page except the 404 page. */
export function readSite(dist = 'dist') {
  const pages = new Map();
  for (const file of walk(dist).filter((f) => f.endsWith('.html')).sort()) {
    const path = '/' + relative(dist, file).replace(/\.html$/, '').replace(/^index$/, '');
    if (path === '/404') continue;
    const html = readFileSync(file, 'utf8');
    const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
    pages.set(path, { html, main, facts: {
      title: text(html.match(/<title>([^<]*)/i)?.[1] ?? ''),
      h1: text(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''),
      words: text(main).split(' ').length,
    } });
  }
  return pages;
}
