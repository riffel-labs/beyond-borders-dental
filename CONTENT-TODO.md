# Content to confirm (Terri)

Pages marked **draft** show a "Draft copy" note on QA. Claude wrote them from
Terri's notes and general knowledge; Terri must read and approve each one.

## Draft pages
None right now. Terri reviewed them all in December 2026.

## Decisions needed
- Legal pages: Terri approved all four in December 2026. Still worth having a
  lawyer look at the terms before launch.
- Free quote: patients email or WhatsApp their x-rays for now. No upload form
  until we decide how health information is handled.
- Reviews: moved from the old site Dec 22, 2026. Terri
  confirmed permission for the 32 on the page. Five were left off because the
  name is unclear or needs checking: two signed Debre A., two signed
  Suzanne M., one signed Jason R.
- Can a dentist be named as medical reviewer on the guides? (Real name and
  credentials only.)
- Logo and share image (next pass, when images come back).

## At launch (Jason)
- Before switching the domain, export every address Google knows from Search
  Console and compare it with `seo/redirect-map.csv`. Dec 22, 2026: several
  indexed pages were missing from the map and have been added.
- 19 old addresses have no new home and will 404 on purpose (see
  `seo/redirect-map.csv`, "gone" rows).
- 5 old addresses use `?` query strings, which `_redirects` can't match;
  handle them with a Cloudflare rule.
