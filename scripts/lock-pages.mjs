// Saves every page's address, Google title, main heading, length and layout as
// approved. Run after a build:  npm run pages:lock
// The saved file is locked to Jason (.github/CODEOWNERS), so running this
// always means the change waits for his approval. That is the point.
import { writeFileSync } from 'node:fs';
import { LOCK_FILE, readSite } from './pages-info.mjs';
const { pages, menu } = readSite();
writeFileSync(LOCK_FILE, JSON.stringify({ menu, pages: Object.fromEntries([...pages].map(([p, v]) => [p, v.facts])) }, null, 1) + '\n');
console.log(`Locked ${pages.size} pages in ${LOCK_FILE}. This change now needs Jason's approval.`);
