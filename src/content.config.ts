import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/*
  Page copy that is mostly long text lives in Markdown files under
  src/content/. Each file's top block (frontmatter) holds the page's search
  title, description and structured pieces; the text below it is the page.
*/

const faq = z.object({ q: z.string(), a: z.string() });
const fact = z.object({ label: z.string(), value: z.string() });

const base = {
  /** The page's main heading (h1). */
  title: z.string(),
  /** The blue link in Google. Under ~55 characters; " | Beyond Borders Dental" is added if it fits. */
  seoTitle: z.string(),
  /** Under the link in Google. 120-160 characters. */
  description: z.string(),
  faqs: z.array(faq).default([]),
  /** Copy written by Claude without a source doc from Terri: flagged on QA until she reviews it. */
  draft: z.boolean().default(false),
  /** One photo under the heading: an id from src/assets/photos/photos.json (standards/images.md). */
  photo: z.string().optional(),
  /** Last time the facts were checked. Shown on the page. */
  reviewed: z.coerce.date().default(new Date('2026-12-16')),
};

const guides = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/guides' }),
  schema: z.object({
    ...base,
    /** One sentence for the guides list. */
    summary: z.string(),
    topic: z.enum(['Implants', 'Costs', 'Planning', 'Playa del Carmen', 'Treatments', 'About us']),
    takeaways: z.array(z.string()).default([]),
    published: z.coerce.date().default(new Date('2026-12-16')),
    /** Slugs of pages to suggest at the end: guides or site paths ("/prices"). */
    related: z.array(z.string()).default([]),
    /** Higher shows first on the guides page. */
    order: z.number().default(0),
  }),
});

const treatments = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/treatments' }),
  schema: z.object({
    ...base,
    /** Short name for menus and cards. */
    name: z.string(),
    summary: z.string(),
    lead: z.string(),
    glance: z.array(fact),
    related: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

const cities = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/cities' }),
  schema: z.object({
    ...base,
    name: z.string(),
    near: z.string(),
    lead: z.string(),
    glance: z.array(fact),
    related: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/legal' }),
  schema: z.object({
    ...base,
    updated: z.string(),
  }),
});

export const collections = { guides, treatments, cities, legal };
