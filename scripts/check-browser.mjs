// Opens the built site in real Chrome (standards/design.md). After a build:
//   npm run check:browser
// 1. Every page at small phone, phone and desktop width: nothing scrolls
//    sideways or is cut off, no tiny text, buttons big enough to tap.
// 2. Google Lighthouse (mobile) on one page of each kind plus new pages.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { Launcher } from 'chrome-launcher';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
import { LOCK_FILE, readSite } from './pages-info.mjs';

const SAMPLE = ['/', '/prices', '/dental-implants-mexico', '/los-algodones', '/guides/dental-implants-101'];
const MIN = { performance: 95, accessibility: 100, 'best-practices': 100, seo: 100 }; // the target is 100; lab speed wobbles a little
const errors = [];
const { pages } = readSite();
const locked = JSON.parse(readFileSync(LOCK_FILE, 'utf8')).pages;

const TYPES = { '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = [p === '/' ? '/index.html' : p, `${p}.html`].map((x) => join('dist', x)).find((x) => extname(x) && existsSync(x));
  if (!f) { res.writeHead(404); return res.end(); }
  const zip = /\.(html|svg|txt)$/.test(f);
  const cache = f.includes('_astro') ? 'public, max-age=31536000, immutable' : 'no-cache';
  res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': cache, ...(zip ? { 'content-encoding': 'gzip' } : {}) });
  res.end(zip ? gzipSync(readFileSync(f)) : readFileSync(f));
}).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const chrome = process.env.CHROME_PATH ?? Launcher.getInstallations()[0];
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });

try {
  const queue = [...pages.keys()];
  await Promise.all([1, 2, 3, 4].map(async () => {
    const tab = await browser.newPage();
    for (let path; (path = queue.shift());) {
      for (const width of [320, 390, 1280]) {
        await tab.setViewport({ width, height: 844 });
        await tab.goto(base + path, { waitUntil: 'load' });
        const bad = await tab.evaluate(() => {
          const out = [];
          const name = (e) => `"${(e.textContent || e.getAttribute('alt') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
          const W = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > W) out.push('scrolls sideways');
          for (const e of document.querySelectorAll('main *, header *, footer *')) {
            if (!e.checkVisibility() || e.closest('.sr, .tbl, svg, .mtxt')) continue;
            const r = e.getBoundingClientRect(); if (!r.width) continue;
            if (r.right > W + 1 || r.left < -1) { out.push(`${name(e)} runs off the screen`); break; }
          }
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n; (n = walk.nextNode());) {
            const e = n.parentElement; if (!n.data.trim() || !e.checkVisibility() || e.closest('.logo, .sr, .mtxt, .qa, script, style')) continue;
            if (parseFloat(getComputedStyle(e).fontSize) < 17) { out.push(`${name(e)} is too small to read`); break; }
          }
          for (const e of document.querySelectorAll('.btn, summary, .nav a')) {
            if (!e.checkVisibility()) continue;
            const r = e.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) { out.push(`${name(e)} is too small to tap (${Math.round(r.width)} x ${Math.round(r.height)})`); break; }
          }
          return out;
        });
        for (const b of bad) errors.push(`${path} at ${width}px wide: ${b}`);
      }
    }
    await tab.close();
  }));

  const fresh = [...pages.keys()].filter((p) => !locked[p]).slice(0, 5);
  console.log('Google Lighthouse, mobile (speed / accessibility / best practices / SEO):');
  for (const path of new Set([...SAMPLE, ...fresh])) {
    if (!pages.has(path)) continue;
    const tab = await browser.newPage();
    const run = async () => (await lighthouse(base + path, { onlyCategories: Object.keys(MIN), skipAudits: ['is-crawlable'], logLevel: 'error' }, undefined, tab)).lhr; // the trial is hidden from Google on purpose
    let lhr = await run();
    if (lhr.categories.performance.score * 100 < MIN.performance) lhr = await run(); // one retry: a busy machine can skew speed
    const s = Object.fromEntries(Object.keys(MIN).map((k) => [k, Math.round(lhr.categories[k].score * 100)]));
    console.log(`  ${Object.values(s).join(' / ')}  ${path}`);
    for (const [k, min] of Object.entries(MIN)) if (s[k] < min) {
      const why = lhr.categories[k].auditRefs.map((r) => lhr.audits[r.id]).filter((a) => a.score !== null && a.score < 0.9).map((a) => a.title).slice(0, 4).join('; ');
      errors.push(`${path}: Lighthouse ${k} is ${s[k]}, needs ${min}. ${why}`);
    }
    await tab.close();
  }
} finally { await browser.close(); server.close(); }

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  console.error(`\nBrowser check failed: ${errors.length} problem(s). See standards/design.md.`);
  process.exit(1);
}
console.log(`Browser check passed (${pages.size} pages at 3 screen widths).`);
