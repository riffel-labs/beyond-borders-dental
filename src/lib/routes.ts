import { getCollection } from 'astro:content';

/** Short link text for pages that aren't in a content collection. */
const STATIC: Record<string, string> = {
  '/': 'Home',
  '/prices': 'Dental prices in Mexico, 2026',
  '/how-it-works': 'How it works',
  '/free-quote': 'Get a free quote',
  '/contact': 'Contact us',
  '/about': 'About us',
  '/reviews': 'Patient reviews',
  '/treatments': 'All treatments',
  '/locations': 'Compare the five cities',
  '/guides': 'All guides',
};

/** Path -> link text for every page on the site. */
export async function linkTitles(): Promise<Map<string, string>> {
  const m = new Map(Object.entries(STATIC));
  for (const g of await getCollection('guides')) m.set(`/guides/${g.id}`, g.data.title);
  for (const t of await getCollection('treatments')) m.set(`/${t.id}`, `${t.data.name} in Mexico`);
  for (const c of await getCollection('cities')) m.set(`/${c.id}`, `Dental care in ${c.data.name}`);
  for (const l of await getCollection('legal')) m.set(`/${l.id}`, l.data.title);
  return m;
}

/** Turns a list of related slugs ("dental-implants-101" or "/prices") into links. Fails the build on a typo. */
export async function resolveRelated(related: string[]): Promise<{ href: string; title: string }[]> {
  const titles = await linkTitles();
  return related.map((r) => {
    const href = r.startsWith('/') ? r : `/guides/${r}`;
    const title = titles.get(href);
    if (!title) throw new Error(`Related link "${r}" does not match any page`);
    return { href, title };
  });
}
