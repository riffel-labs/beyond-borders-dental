// Remembers every page's address, Google title, main heading and length, so
// the next change can point out what moved. Run after a build, once Terri has
// heard the heads-ups:  npm run pages:baseline
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BASELINE, readSite, redirects } from './pages-info.mjs';
const pages = readSite();
const old = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
const gone = Object.keys(old).filter((p) => !pages.has(p) && !redirects().has(p));
if (gone.length) {
  console.error(`Not saved: ${gone.join(', ')} disappeared without a redirect. Add one to seo/redirect-map.csv and run npm run redirects.`);
  process.exit(1);
}
writeFileSync(BASELINE, JSON.stringify(Object.fromEntries([...pages].map(([p, v]) => [p, v.facts])), null, 1) + '\n');
console.log(`Saved ${pages.size} pages in ${BASELINE}.`);
