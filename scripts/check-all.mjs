// Runs every check and reports what it found as advice. Only a site that can't
// be built returns an error (Jason, Dec 30, 2026: advise Terri, never block her).
//   npm run check:all            build, then check
//   npm run check:all -- --built check the dist/ that is already there (deploy workflow)
import { spawnSync } from 'node:child_process';

const run = (cmd) => spawnSync(cmd, { shell: true, stdio: 'inherit' }).status === 0;

if (!process.argv.includes('--built') && !run('npx astro build')) {
  console.error('\nThe site could not be built, so it can\'t be published. Fix this first.');
  process.exit(1);
}

const CHECKS = [
  ['code', 'npx astro check'],
  ['colors', 'node scripts/check-contrast.mjs'],
  ['search', 'node scripts/check-seo.mjs'],
  ['page weight', 'node scripts/check-pages.mjs'],
  ['content', 'node scripts/check-content.mjs'],
  ['browser', 'node scripts/check-browser.mjs'],
];
const advice = CHECKS.filter(([name, cmd]) => { console.log(`\n--- ${name}`); return !run(cmd); }).map(([name]) => name);

console.log(advice.length
  ? `\nADVICE, not a stop: ${advice.join(', ')} found something to improve (see "error:" and "FAIL" lines above). The site can still be published.`
  : '\nAll checks passed.');
if (advice.length && process.env.GITHUB_ACTIONS) console.log(`::warning title=Advice, the site was still published::Worth improving: ${advice.join(', ')}. Details are in this step's log.`);
