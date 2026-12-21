# Standard: who may change what

Added Dec 21, 2026 (Jason). Terri runs the business and the words. Jason runs
the machinery. This page is the line between them, so Terri can work freely
without being able to break anything that matters.

GitHub enforces this through `.github/CODEOWNERS`: a change to a locked file
waits for Jason's approval. If this page and that file disagree, fix it with
Jason. Hand-built pages (home, about, prices...) keep words and layout in the
same file, so `npm run check:design` guards their layout ([design.md](design.md)).

## Terri can change these freely

Claude just does it, on QA.

- Wording on any page, guide, treatment or city (except legal and reviews)
- Prices she has confirmed with the clinics, with the month confirmed
- Office hours, steps, questions and answers, link lists
- Photos that follow [images.md](images.md)
- New guides, up to 5 waiting for approval at a time
- Undoing any of her own changes

## These need Jason

Claude may prepare the change, but it waits for his approval on GitHub.

| What | Why |
|---|---|
| Publishing to the live site | Second pair of eyes |
| Colors, fonts, sizes, spacing, layout, header, footer | Tested for contrast, phones and older eyes |
| Menu and footer links; sections on hand-built pages | The layout is locked ([design.md](design.md)) |
| A page's Google title or main heading, or cutting over 30% of it | Rankings |
| Phone, email, WhatsApp number | One wrong digit loses every lead |
| The "how we're paid" wording | Legal exposure |
| Privacy, terms, cancellation and SMS pages | Legal text |
| Adding or changing a review | Real words and permission only |
| Removing or renaming a page | Google rankings and old links depend on the address |
| Any percentage saving, ranking or medical claim | Needs a source |
| Analytics, chat, forms, video, maps, pop-ups, embeds, any script | Speed, privacy |
| Anything in `standards/`, `scripts/`, `.github/`, settings, packages | These are the guardrails |

## Nobody does these

- Turn off, loosen or skip a check to get a change through
- Launch, or let Google index the trial site, before Jason's launch plan
- Name a clinic or dentist, or invent a review, photo, price or credential
- Collect health details on the site
- Put a patient's name, x-ray, records or contact details in this repo, even
  in a note or a file that is deleted later. It is public, and history stays
- Put a password or key in this repo

## Size of a change

One topic at a time. If a request touches more than about 5 pages, or would
rewrite a page that already ranks (`/guides/dental-implants-101`,
`/los-algodones`), show Terri a short before-and-after summary first, and keep
the page's address, title topic and main headings.
