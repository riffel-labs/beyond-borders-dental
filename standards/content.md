# Standard: wording

Added Dec 21, 2026 (Jason). People trust this site with their health and
savings, and Google judges health sites the hardest. Plain, true and useful
beats clever. `npm run check:content` enforces the lines marked **(auto)**.

## Claims

- No promises about results, pain, risk or how long work lasts. **(auto, common
  phrases)**
- We never guarantee anything ourselves. The clinic gives a written guarantee;
  say "the clinic's written guarantee". **(auto)**
- No "best", "top", "#1", "world-class". Say what is true: "clinics we visit
  ourselves". **(auto, common phrases)**
- No saving percentages without a source and Jason's OK. **(auto)**
- No pressure: "act now", "limited time". **(auto)**
- Not medical advice. Don't tell a reader which treatment they need or that
  they don't need a dentist. Side effects and limits belong in the article.

## Prices

- Only prices Terri has confirmed with the clinics. They live in
  `src/data/content.ts`; update `PRICES_CONFIRMED` at the same time.
- Changing one? Search the guides, treatments and cities for the old number
  and change it everywhere, then list the pages for Terri.
- Read the new number back to Terri before saving it.
- Always "in Mexico", never "with us". **(auto: the page must say it)**

## Clinics, dentists, patients

- Never name a partner clinic or dentist. **(auto for "Dr. Name")**
- Every page says how we're paid. **(auto)**
- Reviews are word for word, first name and last initial, with permission, on
  the reviews page first. Other pages may only repeat those. **(auto)**
- Contact is our one phone number, email and WhatsApp. No forms. **(auto)**

## New pages

- Only when no existing page answers the question. Check first; improving a
  page beats adding one.
- One question per page, answered in the first paragraph.
- At least 250 words, and not a copy of another page with the city or
  treatment swapped. **(auto)**
- At most 5 new pages waiting for Jason at a time. **(auto)** He adds the
  finished ones by approving `npm run pages:lock`.
- Something Claude wrote that Terri hasn't read yet keeps `draft: true` and is
  listed in `CONTENT-TODO.md`. Remove it only when she says she has read it.
- Facts about borders, passports, taxes, insurance or medicine need a link to
  an official or well-known source, checked that day.

## Pasted text

Terri may paste from Word, email, a clinic or another AI. Rewrite it in our
voice as plain text; never paste HTML or styling **(auto)**. Ask where it came
from. Don't publish text copied from another website.

## How it sounds

Warm, plain, unhurried. Short sentences, everyday words, "you" and "we".
Explain a dental term the first time. No ALL CAPS sentences, no rows of
exclamation marks, no emoji. Links say where they go. **(auto)**

## Checklist

1. `npm run check:content` passes.
2. You read the changed text once as a worried 68-year-old on a phone.
3. Every new fact, price, quote and photo came from Terri or a linked source.
