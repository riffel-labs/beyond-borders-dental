# Content to confirm (Terri)

Pages marked **draft** show a "Draft copy" note on QA. Claude wrote them from
Terri's notes and general knowledge; Terri must read and approve each one.

## Draft pages
None right now. Terri reviewed them all in December 2026.

## Decisions needed
- Legal pages: Terri approved all four in December 2026. A lawyer wrote the
  terms.
- Free quote: the form goes to Freshsales (`functions/api/quote.js`). It takes
  no files and no medical details; patients still email or WhatsApp x-rays.
  Jason approved the form and the privacy updates on Dec 23, 2026. A
  test from QA reached Freshsales that day. The lawyer who wrote the terms should see the privacy, SMS and terms updates (Dec 30, 2026: Jason decided the consent box stays required; the policies now say so).
- Reviews: done. 34 moved from the old site Dec 22, 2026, with permission
  confirmed by Terri. Three more were left off on purpose; don't add them.
- Dentures: a typical price in Mexico for partial dentures (left out for now).
- Mercury filling removal: all partner clinics offer it (Terri, Dec 22, 2026).
  Still to come, not needed for launch: the safety steps they use and a
  typical price.
- Can a dentist be named as medical reviewer on the guides? (Real name and
  credentials only.)
- Logo and share image (next pass, when images come back).

## At launch (Jason)
- Before switching the domain, export every address Google knows from Search
  Console and compare it with `seo/redirect-map.csv`. Dec 22, 2026: several
  indexed pages were missing from the map and have been added.
- `SITE_URL` in `astro.config.mjs` still says pages.dev. Change it to the real
  domain, or canonical links and the sitemap point to the trial address.
- 16 old addresses have no new home and will 404 on purpose (see
  `seo/redirect-map.csv`, "gone" rows).
- 5 old addresses use `?` query strings, which `_redirects` can't match;
  handle them with a Cloudflare rule.
- Google Analytics turns on by itself at launch (`src/components/Analytics.astro`),
  using the old site's property. In Google Analytics, mark `generate_lead` as a
  key event to see calls, texts, WhatsApp, emails and quote forms as leads.
