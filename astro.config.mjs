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

// Search engines may index the site only in a prod build with this switch on.
// Launched December 30, 2026. Setting it to false hides the whole site from
// Google, so only Jason changes it. Every pages.dev copy stays hidden either
// way: qa and previews here, and the prod copy in public/_headers.
const LAUNCH_APPROVED = true;
const INDEXABLE = SITE_ENV === 'prod' && LAUNCH_APPROVED;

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
