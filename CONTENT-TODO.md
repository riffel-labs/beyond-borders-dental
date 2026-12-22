# Content to confirm (Terri)

Pages marked **draft** show a "Draft copy" note on QA. Claude wrote them from
Terri's notes and general knowledge; Terri must read and approve each one.

## Draft pages
- Treatments: dentures, root canal, veneers
- Cities: Tijuana, Playa del Carmen
- Guides: implant brands, financing, smile makeover
- Legal: privacy policy, SMS privacy policy, terms (the terms notes had no
  final wording; have a lawyer look)

## Decisions needed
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
