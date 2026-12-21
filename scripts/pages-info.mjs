// Reads the built site (dist/) into the facts that scripts/lock-pages.mjs saves
// and scripts/check-design.mjs compares: layout, titles, headings, length, menus.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
export const text = (h) => h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(strong|b|em|i|span|a|time|abbr)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

// The page's skeleton: every styled element in order, no words. Repeats in a
// row collapse, so one more step, card or price row is not a layout change.
// Photos are left out: they have their own rules (standards/images.md).
function layout(main) {
  const out = [];
  for (const m of main.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)) {
    if (/^(img|svg|path)$/i.test(m[1])) continue;
    const cls = m[2].match(/\bclass="?([^">]*)/)?.[1].trim();
    if (!cls && !/^(section|aside|h1)$/i.test(m[1])) continue;
    out.push(cls ? `${m[1]}.${cls.split(/\s+/).join('.')}` : m[1]);
  }
  // Collapse runs of 1 to 4 repeating elements (a card and its parts).
  for (let size = 1; size <= 4; size++)
    for (let i = 0; i + 2 * size <= out.length;)
      if (out.slice(i, i + size).join() === out.slice(i + size, i + 2 * size).join()) out.splice(i, size);
      else i++;
  return out.join(' ');
}

const links = (h) => [...h.matchAll(/<a\b[^>]*href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => `${text(m[2])} ${m[1]}`);

export function readSite(dist = 'dist') {
  const pages = new Map();
  let menu = '';
  for (const file of walk(dist).filter((f) => f.endsWith('.html')).sort()) {
    const path = '/' + relative(dist, file).replace(/\.html$/, '').replace(/^index$/, '');
    if (path === '/404') continue;
    const html = readFileSync(file, 'utf8');
    const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
    if (path === '/') menu = [...links(html.match(/<header\b[\s\S]*<\/header>/i)?.[0] ?? ''), '|', ...links(html.match(/<footer class="ftr"[\s\S]*<\/footer>/i)?.[0] ?? '')].join(', ');
    // Pages written as .astro files have their own layout; Markdown pages share a locked template.
    const own = path === '/' || existsSync(`src/pages${path}.astro`) || existsSync(`src/pages${path}/index.astro`);
    pages.set(path, {
      html, main,
      facts: {
        title: text(html.match(/<title>([^<]*)/i)?.[1] ?? ''),
        h1: text(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''),
        words: text(main).split(' ').length,
        ...(own ? { layout: layout(main) } : {}),
      },
    });
  }
  return { pages, menu };
}
export const LOCK_FILE = 'seo/locked-pages.json';
