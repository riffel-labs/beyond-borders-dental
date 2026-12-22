# Content to confirm (Terri)

Pages marked **draft** show a "Draft copy" note on QA. Claude wrote them from
Terri's notes and general knowledge; Terri must read and approve each one.

## Draft pages
None right now. Terri reviewed them all in December 2026.

## Decisions needed
- US price for All-on-4 ($30,000–45,000 per arch): no source found for it.
  2026 published estimates run lower. Confirm or change it, then add the
  source to the "Dental work in Mexico" guide.
- Legal pages: Terri approved all four in December 2026. Still worth having a
  lawyer look at the terms before launch.
- Free quote: patients email or WhatsApp their x-rays for now. No upload form
  until we decide how health information is handled.
- Reviews: 3 are on the site. Confirm permission to use them, and send the
  rest (the old site has about 32).
- Can a dentist be named as medical reviewer on the guides? (Real name and
  credentials only.)
- Logo and share image (next pass, when images come back).

## At launch (Jason)
- 19 old addresses have no new home and will 404 on purpose (see
  `seo/redirect-map.csv`, "gone" rows).
- 5 old addresses use `?` query strings, which `_redirects` can't match;
  handle them with a Cloudflare rule.
