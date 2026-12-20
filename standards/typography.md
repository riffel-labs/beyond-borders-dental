# Standard: typography

Our readers are mostly middle-aged and older, many reading on a phone.
Every rule here favors easy reading over style. Targets WCAG 2.2 AA.

## Font

- **Atkinson Hyperlegible** for everything (headings and body), regular 400,
  bold 700. No italic file (the browser slants regular). It was designed by the Braille Institute for low-vision
  readers: letters that are easy to confuse (I l 1, O 0, b d) look different.
- Self-hosted in `src/assets/fonts/`, cut down to Latin and Latin-1 letters:
  2 woff2 files, about 19 KB total (see [performance.md](performance.md)).
  No Google Fonts request. Regular is preloaded.
- Fallback: "Atkinson fallback", local Arial resized to Atkinson's shape
  (size-adjust 98%, ascent 96.9%, descent 29.6%) so text doesn't jump when
  the font arrives (CLS 0).
- No other fonts, no script or decorative fonts, no thin weights (below 400).

## Size

The root size is **20px** (`html { font-size: 125% }`), so `1rem` = 20px.
Always use `rem`, never `px`, so the visitor's own browser text-size setting
still works. Sizes live in `src/styles/site.css`:

| Use | Phone | Wider screens |
|---|---|---|
| Fine print only (footer legal, QA bar, labels) | 0.875rem (17.5px) | same |
| Body text, lists, nav | 1rem (20px) | same |
| Lead paragraphs | 1.15rem (23px) | 1.25rem (25px) |
| h3, card titles | 1.25rem (25px) | 1.4rem (28px) |
| h2 | 1.75rem (35px) | 2.1rem (42px) |
| h1 | 2.25rem (45px) | 3rem (60px) |

- **Nothing smaller than 0.875rem.**
- 0.875rem only for fine print a visitor doesn't need to act on.
- One `h1` per page. Headings go in order (h1, h2, h3) without skipping.
- Headings describe the section in plain words.

## Spacing and line length

- Body line height **1.6** (set on `html`). Headings 1.25, balanced with
  `text-wrap: balance`.
- Paragraphs are at most about **70 characters** wide (`p { max-width: 70ch }`
  in `site.css`). Don't override it to make text wider.
- At least 1rem between paragraphs.
- Layout must survive WCAG text spacing (1.4.12): letter spacing up to 0.12em,
  word spacing 0.16em, line height 1.5 and paragraph spacing 2em, with no
  text cut off. Don't give text boxes fixed heights.

## Style

- Left-aligned body text. Centered text only for short headings, hero and
  call-to-action blocks (three lines or fewer). Never justified.
- Bold for emphasis. Italics only for short phrases, never whole paragraphs.
- ALL CAPS only for short labels (five words or fewer), with a little letter spacing.
- Plain, warm sentences. Sentence case for headings and buttons.
- No text inside images.

## Links

- Text links use `link` color, **bold and underlined** (the base style for
  `<a>` without classes). Never remove the underline from links in text.
- Link text says where it goes ("Read how it works"), never "click here".

## Buttons and tap targets

- Buttons (`.btn`): bold, at least 1rem, rounded `--radius-card`. Main
  action uses `--color-action` with `--color-action-contrast`.
- Every link and button is at least **44 x 44px** to tap (WCAG 2.5.8 asks for
  24px; we use 44 for our readers), with at least 8px between neighbors.
- Phone numbers are tappable `tel:` links.

## Focus, zoom and motion

- Every interactive element shows a clearly visible focus outline (2.4.7),
  at least 3:1 against its background. Don't remove outlines.
- At 200% zoom and at 320px wide, nothing is lost or scrolls sideways
  (1.4.4, 1.4.10).
- Respect `prefers-reduced-motion`: no animation beyond small transitions.

## Contrast

See [themes.md](themes.md). In short: every text color must reach 4.5:1 on
its background, and body text 7:1.
