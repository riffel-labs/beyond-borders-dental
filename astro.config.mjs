// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Which environment this build is for. Set by the deploy workflow:
//   prod    -> branch `main`
//   qa      -> branch `qa`
//   preview -> any other branch
const SITE_ENV = process.env.SITE_ENV ?? 'preview';

// Search engines may index the site ONLY when this is a prod build AND the
// site has been deliberately launched. Until then every environment is
// noindex so this proof of concept never competes with the existing site.
const SITE_LAUNCHED = process.env.SITE_LAUNCHED === 'true';
const INDEXABLE = SITE_ENV === 'prod' && SITE_LAUNCHED;

// The public address of the site. Change this one value when a real domain
// is attached.
const SITE_URL = 'https://beyond-borders-dental.pages.dev';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  build: {
    inlineStylesheets: 'always',
  },
  integrations: INDEXABLE ? [sitemap()] : [],
  vite: {
    plugins: [tailwindcss()],
    define: {
      __SITE_ENV__: JSON.stringify(SITE_ENV),
      __INDEXABLE__: JSON.stringify(INDEXABLE),
    },
  },
});
