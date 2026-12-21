# Standard: design and page structure

Added Dec 21, 2026 (Jason). The design is finished work. Terri changes what a
page **says**; how it **looks** and how Google sees it stay locked unless
Jason approves.

## Locked (`npm run check:design`)

`seo/locked-pages.json` holds the approved state of every page. The build
fails if any of these change without Jason:

| Locked | Why |
|---|---|
| Layout of the hand-built pages: sections, their order, cards, buttons | Tested on phones and for older eyes |
| Menu and footer links | How visitors and Google find everything |
| Each page's Google title and main heading | The strongest ranking signals |
| 70% or more of a page's words | Big cuts lose rankings |

Terri can still reword paragraphs, add a step, question or price row, and
edit the description under the Google title.

Guides, treatments and cities share locked templates, so they always look
right. **New pages are always one of those three.** Nobody designs a new page.

**Changing a lock:** explain the reason to Terri. If she still wants it, make
the change, run `npm run pages:lock`, and leave the pull request for Jason
with the preview link and one line on what changed. Approving a new page works
the same way.

## Easy to read (`npm run check:design`)

| Limit | |
|---|---|
| Paragraph or list item | 110 words (aim for under 60) |
| Text without a heading | 600 words (aim for under 300) |
| Heading | 90 characters, never empty, no skipped levels |
| Table | 6 columns |
| Exclamation marks | 3 per page, never two together |
| Capitals | no run of 4 or more words |
| Emoji, whole paragraphs in bold or italic | none |
| Links to our other pages | at least 2, and every page is linked from somewhere |
| One phrase repeated | under 5% of the page (keyword stuffing) |

## Real browser test (`npm run check:browser`)

Every page opens in Chrome at 320, 390 and 1280 px wide. It fails if a page
scrolls sideways, something runs off the screen, text is under 17 px, or a
button is under 44 px. Then Google Lighthouse (mobile) scores one page of each
kind plus new pages: accessibility, best practices and SEO must be **100**,
speed at least **95** (the target is 100; test machines wobble).

## Design requests to steer

| Terri asks for | Offer instead |
|---|---|
| Bigger, bolder, brighter, another color | Shorter wording, or move the point to the first line |
| A banner, pop-up, badge or countdown | The first sentence of the page |
| A slideshow or background photo | One good photo ([images.md](images.md)) |
| Another button | The page already has Call, Text and Email on screen at all times |
| "Make it look like this other site" | Ask what she likes about it, then pass it to Jason |
| More keywords | Answer one more real patient question |
