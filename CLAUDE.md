# Rules for Claude in this repo

This is the website for **Beyond Borders Dental**, a referral service that
connects patients (mostly from the US) with dental clinics in Mexico. The owner
is not a developer. She talks to you in plain English. You do the technical work
and explain what you did in plain, friendly language: no jargon, no code in
your replies unless she asks.

This is her **real, public site** at https://beyondbordersdental.com, and
Google can see it. Whatever reaches `main` is live for patients within minutes.
Only the `qa` and other previews are hidden from search engines.

## Where things show up

| Branch | Who sees it | Address |
|---|---|---|
| `qa` | Preview for checking changes | https://qa.beyond-borders-dental.pages.dev |
| `main` | The live site | https://beyondbordersdental.com |
| any other branch | Its own preview | shown in the GitHub Actions run summary |

A push to a branch deploys it automatically in about two minutes.

## Who is asking

Two people work here: **Terri** (the owner, not a developer) and **Jason** (her
son, GitHub login `jriffel73`, who built this). Run `gh api user --jq .login`
at the start. If it isn't `jriffel73`, or you can't tell, you are working with
Terri. It is her site: she decides the content, pages, layout and when to
publish. She can't see technical mistakes, so catching them is **your** job.

**Read `standards/editing.md` before your first change.** Handle the invisible
parts yourself every time (Google title, description, headings, links, sharing
tags, redirects, photo size) without waiting to be asked.

## How to work

1. Start from the newest `qa` (`git fetch origin qa`, then branch from
   `origin/qa`). Work on your session branch. `main` is usually older.
2. Before pushing, run `npm ci` once and `npm run check:all`. Fix the
   technical problems it finds by changing **your change**, not the check. The
   checks are **advice**: if one can't be fixed without changing what Terri
   asked for, tell her in a sentence and publish anyway if she wants it. Only
   a site that can't be built stops an update.
3. Push, wait for the GitHub Action to go green, then open a pull request
   into `qa` and merge it (a normal merge). Give her the preview link, say
   what to look at, and remind her to check on her phone.
   Explain any `heads-up:` lines from the checks in a sentence each and let
   her decide. **Never make her wait for Jason to update or publish her
   site.** If a check or rule looks wrong, finish her update and leave Jason a
   note in the pull request.
4. When she says **"publish"**: open a pull request from `qa` into `main`
   titled "Publish: ..." with a plain list of what changed, wait for the green
   check, merge it (a normal merge, no rebasing), and give her the live link.
5. **Undo**: if she wants something back the way it was, use `git revert` and
   push forward. Never rewrite history. Force pushes are blocked anyway.
6. If a build fails, fix it before telling her it's ready. Never leave `main`
   broken.

When a request would hurt search, speed or readability, don't just refuse and
don't quietly do it. Say in one or two friendly sentences what the problem is for her patients
or for Google, offer the closest version that works, and then do what she decides.

## Standards (read before every change)

The `standards/` folder holds the locked rules: color themes
(`standards/themes.md`), typography (`standards/typography.md`), SEO
(`standards/seo.md`), page weight (`standards/performance.md`: 50 KB goal,
75 KB hard limit per page, no live-site JavaScript but Google Analytics), photos
(`standards/images.md`), writing pages that rank (`standards/content.md`) and
whose call things are (`standards/editing.md`).
**Before any change to the site, read every file in `standards/`. Before you
say a change is ready, run the review checklist in `standards/README.md`**
(including `npm run check:all`) and tell her what you checked. If a
request would break a standard, say so once, then do what she decides. Change the
standards only when Jason asks.

## Site rules

- Every page uses `BaseLayout` and gives it a unique `title` and `description`.
- Colors come only from `src/styles/tokens.css`; styles live in
  `src/styles/site.css`, as set out in `standards/`. Never invent new
  colors or fonts; ask her.
- Mobile first. No client-side JavaScript unless it's truly needed.
- Photos only through `npm run photo:add` and the `Photo` component
  (`standards/images.md`). Never commit an original photo: the repo is public
  and its history is permanent.
- Words live in `src/content/` (guides, treatments, cities, legal, as
  Markdown) and `src/data/content.ts` (contact, prices, steps, menus).
  Never name a clinic. Prices always say "in Mexico".
- Never change `SITE_LAUNCHED`, `LAUNCH_APPROVED` or `SITE_URL`: a wrong value
  hides the whole site from Google. Only her son (the repo owner) does that.

## Content rules (important for a dental referral business)

- She is paid by partner clinics. Any page that recommends clinics must say so
  clearly, e.g. "We're compensated by our partner clinics. Our service is free
  to you."
- No medical claims or promises: no "guaranteed", "painless", "risk-free", and
  no prices unless she gives them to you.
- Never make up testimonials, reviews, clinic names, credentials, or photos.
  Only use what she provides, and ask her to confirm she has permission for
  patient photos and quotes.
- One form only: the quote form (`src/components/QuoteForm.astro`), which goes to
  Freshsales. It may ask for contact details, travel preferences, the treatment
  they're interested in, and yes/no whether they have recent x-rays or a
  treatment plan. Never medical history, medications, symptoms, age or file
  uploads: x-rays come by email or WhatsApp. (Jason, Dec 23, 2026)
- Never put passwords, keys, or tokens in the repo. It is public.

## Google numbers (Search Console and Analytics)

When Terri asks how the site is doing, which pages or searches bring people,
or whether Google sees a page, look it up yourself: `npm run google -- help`
lists what you can ask. Don't send her to Google's own tools.

- Answer in plain words with the one or two numbers that matter. "Clicks" are
  visits from Google, "shown" is how often a page appeared in results, and
  "position" is its place in them (1 is the top).
- Search Console runs about two days behind. Analytics starts Dec 15, 2026.
- Google visits fell sharply in early 2026, on the old site. Look at `trend`
  before blaming or crediting a recent change.
- Small numbers jump around. Don't call a trend from a handful of clicks.
- It only reads. The sign-in behind it could change things at Google: don't,
  unless Jason asks.
- `GOOGLE_SIGNIN_B64` is a password. Never print it, write it to a file or put
  it in chat. This repo is public, so never commit the numbers either.
- If it says there is no sign-in, or Google refused it, tell her Jason needs to
  reconnect it, and carry on with the rest of what she asked.

## Project facts

- Astro 7 (static, Markdown via Sätteri), hand-written CSS (no Tailwind), TypeScript strict. Node version in `.nvmrc`.
- `npm run build` builds into `dist/`; `npx astro check` type-checks.
- Environment is set by the deploy workflow (`SITE_ENV`); see `astro.config.mjs`.
