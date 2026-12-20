# Rules for Claude in this repo

This is the website for **Beyond Borders Dental**, a referral service that
connects patients (mostly from the US) with dental clinics in Mexico. The owner
is not a developer. She talks to you in plain English. You do the technical work
and explain what you did in plain, friendly language: no jargon, no code in
your replies unless she asks.

Right now the site is a **trial**. Her real site stays where it is; this one
lives only at the pages.dev addresses below and is hidden from search engines.

## Where things show up

| Branch | Who sees it | Address |
|---|---|---|
| `qa` | Preview for checking changes | https://qa.beyond-borders-dental.pages.dev |
| `main` | The "live" site | https://beyond-borders-dental.pages.dev |
| any other branch | Its own preview | shown in the GitHub Actions run summary |

A push to a branch deploys it automatically in about two minutes.

## How to work

1. Make changes on `qa` (or your session branch, then merge it into `qa`).
   Never push to `main` unless she says **"publish"**.
2. After pushing, wait for the GitHub Action to go green, then give her the
   preview link and tell her what to look at. Remind her to check on her phone.
3. When she says **"publish"**: merge `qa` into `main` (a normal merge, no
   rebasing), push, wait for the Action, and give her the live link.
4. **Undo**: if she wants something back the way it was, use `git revert` and
   push forward. Never rewrite history. Force pushes are blocked anyway.
5. If a build fails, fix it before telling her it's ready. Never leave `main`
   broken.

## Standards (read before every change)

The `standards/` folder holds the locked rules: color themes
(`standards/themes.md`), typography (`standards/typography.md`), SEO
(`standards/seo.md`) and page weight (`standards/performance.md`: 50 KB goal,
75 KB hard limit per page, no images, no live-site JavaScript).
**Before any change to the site, read every file in `standards/`. Before you
say a change is ready, run the review checklist in `standards/README.md`**
(including `npm run check:all`) and tell her what you checked. If a
request would break a standard, say so and ask before doing it. Change the
standards only when Jason or Terri asks.

## Site rules

- Every page uses `BaseLayout` and gives it a unique `title` and `description`.
- Colors come only from `src/styles/tokens.css`; styles live in
  `src/styles/site.css`, as set out in `standards/`. Never invent new
  colors or fonts; ask her.
- Mobile first. No client-side JavaScript unless it's truly needed.
- No images in this first pass, logo included (`standards/performance.md`).
  When they return, they go through `astro:assets` (`<Image />`).
- Words live in `src/content/` (guides, treatments, cities, legal, as
  Markdown) and `src/data/content.ts` (contact, prices, steps, menus).
  Never name a clinic. Prices always say "in Mexico".
- Never set `SITE_LAUNCHED` or remove `noindex`. Only her son (the repo owner)
  does that.

## Content rules (important for a dental referral business)

- She is paid by partner clinics. Any page that recommends clinics must say so
  clearly, e.g. "We're compensated by our partner clinics. Our service is free
  to you."
- No medical claims or promises: no "guaranteed", "painless", "risk-free", and
  no prices unless she gives them to you.
- Never make up testimonials, reviews, clinic names, credentials, or photos.
  Only use what she provides, and ask her to confirm she has permission for
  patient photos and quotes.
- No forms that collect health information. Contact is by phone, email, or
  WhatsApp link only.
- Never put passwords, keys, or tokens in the repo. It is public.

## Project facts

- Astro 7 (static, Markdown via Sätteri), hand-written CSS (no Tailwind), TypeScript strict. Node version in `.nvmrc`.
- `npm run build` builds into `dist/`; `npx astro check` type-checks.
- Environment is set by the deploy workflow (`SITE_ENV`); see `astro.config.mjs`.
