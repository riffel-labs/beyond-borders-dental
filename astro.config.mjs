// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tableWrap from './src/lib/table-wrap.mjs';

// Which environment this build is for. Set by the deploy workflow:
//   prod    -> branch `main`
//   qa      -> branch `qa`
//   preview -> any other branch
const SITE_ENV = process.env.SITE_ENV ?? 'preview';

// Search engines may index the site ONLY when this is a prod build AND the
// site has been deliberately launched. Until then every environment is
// noindex so this proof of concept never competes with the existing site.
// Two switches, both needed: the GitHub variable can be changed by anyone who
// can push, so LAUNCH_APPROVED (this file, locked to Jason in
// .github/CODEOWNERS) is the one that really protects the launch.
const LAUNCH_APPROVED = true;
const SITE_LAUNCHED = process.env.SITE_LAUNCHED === 'true';
const INDEXABLE = SITE_ENV === 'prod' && SITE_LAUNCHED && LAUNCH_APPROVED;

// The public address of the site: page addresses for Google, the sitemap and
// link previews all use it.
const SITE_URL = 'https://beyondbordersdental.com';

/**
 * Only the QA build needs every color theme (for the theme picker). Every
 * other build ships the default theme alone, so visitors never download CSS
 * they can't use. The QA-only part of tokens.css sits between
 * `@qa-only:start` and `@qa-only:end` comments. See standards/performance.md.
 * @returns {import('vite').Plugin}
 */
function qaOnlyThemes() {
  return {
    name: 'bbd-qa-only-themes',
    enforce: 'pre',
    transform(code, id) {
      if (SITE_ENV === 'qa' || !id.split('?')[0].endsWith('tokens.css')) return null;
      return code.replace(/\/\* @qa-only:start \*\/[\s\S]*?\/\* @qa-only:end \*\//g, '');
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  // One address style: no trailing slash. /about is the page; /about/
  // redirects to it (Cloudflare Pages does this for `about.html`).
  trailingSlash: 'never',
  build: {
    format: 'file',
    // Every page is one self-contained HTML file: all CSS inlined.
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  markdown: { processor: satteri({ hastPlugins: [tableWrap] }) },
  integrations: INDEXABLE ? [sitemap()] : [],
  vite: {
    plugins: [qaOnlyThemes()],
    build: { assetsInlineLimit: 0 },
    define: {
      __SITE_ENV__: JSON.stringify(SITE_ENV),
      __INDEXABLE__: JSON.stringify(INDEXABLE),
    },
  },
});
