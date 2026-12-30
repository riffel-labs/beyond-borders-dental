# Standard: writing for people and for Google

Added Dec 21, 2026 (Jason). Organic search is how patients find Terri. What a
page says is her call; this is how Claude helps it rank. **(fix)** is
reported by the checks and Claude fixes it, **(heads-up)** is mentioned to her,
the rest is craft. Nothing here blocks publishing.

## Every page

- One clear topic, in the words patients search. The first paragraph answers
  the main question.
- Google title: under 60 characters, topic first, unlike any other page's.
  Description: 120 to 160 characters. Claude writes both whenever a page is
  added or its topic changes, and shows them to Terri. **(fix)**
- One main heading, then headings in order. **(fix)**
- Links say where they go. **(fix)** Link to two or more related pages, and
  link to a new page from an older one. **(fix if nothing links to it)**
- Short paragraphs **(heads-up over 110 words)**, a heading every few
  paragraphs, tables only when comparing.

## Things that quietly hurt rankings

- Removing or renaming a page without a redirect **(fix)**. Add a line to
  `seo/redirect-map.csv` pointing at the closest page, run `npm run redirects`.
  Older lines that pointed at the removed page must point there too.
- Changing the Google title or main heading of a page that already ranks, or
  cutting a third of it **(heads-up)**.
- The same page again with the city or treatment swapped **(fix at 60% the
  same, heads-up at 45%)**; many thin pages at once **(heads-up)**.
- Repeating a search phrase over and over **(fix)**.
- Unsourced health or money claims. Google holds these topics to its highest
  bar, so "painless", "guaranteed", "best dentist" and bare savings figures
  work against her **(heads-up)**. Link facts to a good source.

## Facts and trust

- Never invent a price, review, credential, clinic or photo. Use what Terri
  gives. When a price changes, update `src/data/content.ts`, then search the
  other pages for the old number.
- Contact details live once, in `CONTACT` in `src/data/content.ts`; every link
  must match it **(fix)**.
- The site is public, and so is this repo: never a patient's name, x-ray or
  records, even in a note.

## Pasted text

Terri may paste from Word, email or another site. Turn it into clean Markdown;
pasted HTML breaks the markup **(fix)**. Text copied from another website
won't rank and isn't ours to use, so rewrite it.
