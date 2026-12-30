export const SITE_ENV = __SITE_ENV__;
export const INDEXABLE = __INDEXABLE__;
/** Google Analytics property, the same one the old site uses. Public, not a secret. */
export const GA_ID = 'G-PR0TM5LHYL';

export const SITE = {
  name: 'Beyond Borders Dental',
  legalName: 'Beyond Borders Dental, LLC',
  description:
    'A free referral service connecting US and Canadian patients with dental clinics in Mexico we know personally, since 2016.',
  locale: 'en_US',
  foundingDate: '2016',
} as const;

/** Absolute URL for a site path: no .html, no trailing slash (our one address style). */
export function abs(path: string, site: URL | undefined): string {
  const u = new URL(path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''), site);
  return u.pathname === '/' ? u.href : u.href.replace(/\/$/, '');
}
