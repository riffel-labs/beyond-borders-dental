# Standard: performance and page weight

Locked Dec 20, 2026 (Jason). The site must be **fast on a cheap phone on a
weak signal**. We get there by controlling exactly what every page downloads.

## Budgets (enforced by `npm run check:pages`)

| What | Goal | Hard limit (build fails) |
|---|---|---|
| One page (HTML with all CSS inside, before compression) | **under 50 KB** | **75 KB** |
| Font files, all pages together | 2 files | 2 files, **24 KB** total |
| Images, video, audio, SVG files | none (this pass) | any one fails the build |
| JavaScript on the live site | none | any `<script>` other than JSON-LD fails |
| Requests to other websites (CDNs, Google Fonts, trackers) | none | any one fails the build |

**Never cut content to hit a number.** If a real page goes over 50 KB, that
is a warning to look for waste (repeated markup, unused CSS), not a reason to
delete words. Only the 75 KB hard limit stops a build, and raising it is
Jason's call.

## How a page is built

- **One file per page.** All CSS is inlined in the page (`inlineStylesheets:
  'always'`). The only other files are the two font files, which are cached
  for a year after the first visit.
- **No images in this first pass, logo included.** The logo is text. Icons
  are text characters. When images come back, they will get their own budget
  here first.
- **No JavaScript on the live site.** Menus and FAQ answers use the browser's
  built-in `<details>` element. The theme picker script exists only on QA.
- **No Tailwind, no CSS framework.** All styles are hand-written in
  `src/styles/site.css` using the color roles in `tokens.css`. Add a rule
  there only when an existing one can't do the job.
- **QA-only code stays on QA.** Themes A and B are wrapped in
  `/* @qa-only:start */ ... /* @qa-only:end */` in `tokens.css` and removed
  from every other build, so live pages carry only the theme in use.
- Pages are plain addresses with no trailing slash (`/prices`, not
  `/prices/`). Old addresses are in `public/_redirects`, generated from
  `seo/redirect-map.csv` by `npm run redirects`.
- `public/_headers` sets security headers and caches `/_astro/*` (fonts) for a
  year.

## Fonts: what they cost (for Terri)

A font is a download, like a photo. Every style (regular, bold, italic) is a
separate file. Before this standard the site loaded about **35 KB** of font
files. Now it is **2 files, about 19 KB**:

- Only the letters English and Spanish need (Latin and Latin-1), cut from the
  full font.
- Regular and bold only. No italic file: italics are rare and the browser
  can slant the regular letters.
- A matched backup font (Arial, resized to Atkinson's shape) shows text
  instantly, so nothing jumps when the real font arrives.

A third font or a new weight costs about 10 KB on every first visit. Ask
Jason before adding one.

## Speed targets

Same as [seo.md](seo.md): PageSpeed 100 in all four scores on mobile,
LCP under 1.0 s, INP under 100 ms, CLS 0.

## Checklist

1. `npm run build` then `npm run check:pages` passes. Read its report: the
   five largest pages and their compressed size.
2. Any page over 50 KB: say so in your reply and why.
3. No new fonts, images, scripts or outside requests without Jason's OK.
