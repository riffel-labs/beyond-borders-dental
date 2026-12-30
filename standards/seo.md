# Standard: SEO (search and sharing)

Google search is how most patients find us, so every page is built to be
found, trusted and fast. Our audience is mostly middle-aged and older,
about 70% on phones, searching about health and money. Google holds those
topics to its highest bar ("Your Money or Your Life"), so **trust comes
first**.

There is no trick. Google's own guidance (Dec 2026) says optimizing for its
AI answers "is still SEO". We do not add AI text files (`llms.txt`), special
AI markup, or keyword stuffing; Google ignores them or treats them as spam.

Background and sources: the
[SEO assessment](https://claude.ai/artifact/CAJ6dezYZJa6taxj1mzRSb).
One-time launch work (the 210 redirects, moving the ranking articles) is a
deliverable, not part of this standard.

## 1. Speed: "perfect", not "good"

Measured with Google PageSpeed Insights, **mobile**, on the deployed page.

| Measure | Our target | Google's "good" line |
|---|---|---|
| PageSpeed score: Performance, Accessibility, Best Practices, SEO | **100 in all four** | 90 |
| Largest Contentful Paint (main content visible) | **under 1.0 s** | 2.5 s |
| Interaction to Next Paint (tap responds) | **under 100 ms** | 200 ms |
| Cumulative Layout Shift (page jumps) | **0** | 0.1 |
| Total Blocking Time | **0 ms** | 200 ms |

- If a change drops a page below a target, fix it or tell Terri what it costs.
- No client-side JavaScript unless truly needed (see `CLAUDE.md`).
- Photos through the `Photo` component ([images.md](images.md)), which sets
  width and height (prevents layout shift). The top image of a page (the LCP image) loads eagerly with
  `fetchpriority="high"`; everything below the fold loads lazily.
- Fonts stay self-hosted, preloaded only if they are the LCP, with
  `font-display: swap`.
- Analytics must not break the targets. Google Analytics loads in a way that
  keeps every score at 100 (for example after the page is idle or off the
  main thread), or it is not added.

## 2. The page header (`<head>`)

`BaseLayout` and `src/components/SEO.astro` produce all of this. Pages only
pass `title`, `description` and, where they have one, `image`. Never write
head tags by hand in a page.

### Required on every page

| Tag | Rule | Why it matters |
|---|---|---|
| `<html lang="en">` | Always | Language for search and screen readers |
| `<meta charset>` and `<meta name="viewport">` | `width=device-width, initial-scale=1`; never block zoom | Phone-friendly is a ranking requirement |
| `<title>` | Unique, under about 60 characters, main topic first, then ` \| Beyond Borders Dental` | **High.** The blue link in Google. Biggest single on-page factor |
| `<meta name="description">` | Unique, 120 to 160 characters, plain sentence that answers "why click" | **High for clicks.** Often shown under the link |
| `<link rel="canonical">` | Absolute address of the page itself, one per page | **High.** Tells Google which address is the real one |
| `robots` `noindex` | Only while the site is a trial (automatic). Never added by hand | Keeps the trial out of Google |
| Favicon (`.svg` + `.ico`) and `theme-color` | Always | Shown next to our name in mobile results |

### Sharing tags (Open Graph and X/Twitter)

These control the preview card when someone shares a link by text message,
Facebook, WhatsApp or email. **They do not affect Google ranking.** They
matter because our patients share links with spouses and family.

| Tag | Rule |
|---|---|
| `og:type` | `website` (pages) or `article` (blog posts) |
| `og:site_name`, `og:locale` | `Beyond Borders Dental`, `en_US` |
| `og:title`, `og:description`, `og:url` | Same as the page title, description and canonical |
| `og:image` + `og:image:alt` | 1200 x 630 px, under 300 KB. Every page has one: its own, or the site default |
| `twitter:card` | `summary_large_image` when there is an image |

### Structured data (JSON-LD)

Labels that tell Google exactly what a page is. No direct ranking boost, but
they help Google understand and display pages and support trust.

| Where | Type | Must include |
|---|---|---|
| Every page | `Organization` | name, url, logo, contact email/phone, `sameAs` (real social profiles only) |
| Every page except home | `BreadcrumbList` | Matches the visible breadcrumb |
| Blog posts and guides | `Article` | headline, author (a real `Person`), `reviewedBy` dentist where given, `datePublished`, `dateModified`, image |

- Only describe what is visible on the page. Never mark up fake reviews,
  ratings, prices or credentials.
- No `FAQPage` markup expecting stars or dropdowns in Google: since 2023
  Google shows those only for government and major health sites.
- Valid in Google's Rich Results Test with zero errors.

### Not used

`meta keywords` (ignored by Google), `llms.txt` and AI-specific markup
(ignored), `nofollow` on our own links.

## 3. Addresses (URLs)

- Short, lowercase, words joined by hyphens, in the words patients search:
  `/los-algodones`, `/guides/dental-implants-101`. No trailing slash:
  `/prices`, never `/prices/` (the checks flag links with one).
- Once launched, an address never changes. If one must, add a permanent
  (301) redirect in the same change: edit `seo/redirect-map.csv`, run
  `npm run redirects` (writes `public/_redirects`). `npm run check:pages`
  flags it if a redirect points nowhere or hides a real page.
- Legal pages (privacy, terms, cancellation) are `noindex, follow` after
  launch: findable from the footer, not in search results.
- Every page is in the sitemap (automatic at launch) and linked from at least
  one other page. No orphan pages.

## 4. Page content

- One `<h1>` per page saying what the page is about in patients' words
  ("Dental implants in Mexico", not "Our services"). Headings in order
  (h2 under h1, h3 under h2).
- Answer the main question in the first paragraph, then go deeper. Short
  paragraphs, real headings, tables for comparisons.
- Link to at least two related pages, with link text that says where it goes
  (never "click here").
- Every meaningful image has a text description (`alt`) that says what it
  shows; decorative images use `alt=""`.
- No mass-produced pages (one page per city per treatment, say) written just
  to catch searches. Google treats that as spam.

## 5. Trust (health topics)

- Every article names its writer and the dentist who reviewed it (only real
  people and credentials Terri provides) and shows a "last reviewed" date.
- Facts that can be checked link to a source. Prices say "in Mexico" and
  the date they were confirmed.
- Lead with first-hand experience: Terri's knowledge of the clinics, the
  trip and the aftercare is what nobody else can copy.
- All content rules in `CLAUDE.md` still apply: compensation disclosure, no
  guarantees, no invented reviews, no health forms.

## 6. Goals and monthly check (after launch)

Judge success by **leads**, not traffic: Google's AI answers mean fewer
clicks for everyone.

| Measure | Where | Goal |
|---|---|---|
| Calls, WhatsApp taps, email taps | Analytics | Rising month over month |
| Clicks and appearances, top 10 pages | Search Console | No loss in the 60 days after launch |
| Key searches ("los algodones", implants in Mexico) | Search Console | Into the top 5 within 6 months |
| Searches for "Beyond Borders Dental" | Search Console | Rising |
| Core Web Vitals report | Search Console | Every page "good"; lab targets above met |

Monthly: check Search Console for errors and dropped pages. Refresh the top
5 articles at least once a year (prices, dates, facts).

## Not yet compliant (Dec 20, 2026)

- No share image (`og:image`) yet. Shares show a text card.
- `Organization` has contact details but no logo or `sameAs` yet.
- Articles are signed "The Beyond Borders Dental team" (Terri prefers not to
  be named). No dentist reviewer yet: waiting on Terri for a real name and
  credentials.
- Pages marked draft (written by Claude, not yet checked by Terri) show a
  "Draft copy" note on QA.
- Speed targets not yet measured on the deployed site. Lighthouse in the build
  (5 sample pages, Dec 21, 2026) scores 100 in all four.

## Checklist (add to every review)

1. `npm run check:seo` passes (after `npm run build`). It checks every built
   page for: language, viewport, one unique title and description of the
   right length, canonical, sharing tags, valid JSON-LD, one `<h1>`, and
   `alt` on every image.
2. New or changed page: run PageSpeed Insights (mobile) on its preview
   address. All four scores 100, targets in section 1 met.
3. New or changed address: old address redirects (301) to the new one.
4. Articles: author, reviewer, dates and sources present.
