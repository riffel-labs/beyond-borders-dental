# Standard: typography

Our readers are mostly middle-aged and older, many reading on a phone.
Every rule here favors easy reading over style. Targets WCAG 2.2 AA.

## Font

- **Atkinson Hyperlegible** for everything (headings and body), regular 400,
  bold 700, italic 400. It was designed by the Braille Institute for low-vision
  readers: letters that are easy to confuse (I l 1, O 0, b d) look different.
- Self-hosted through `@fontsource/atkinson-hyperlegible` (no Google Fonts
  request). Fallback: the device's system sans-serif.
- No other fonts, no script or decorative fonts, no thin weights (below 400).

## Size

The root size is **20px** (`html { font-size: 125% }`), so `1rem` = 20px and
Tailwind sizes scale with it. Always use `rem`-based Tailwind sizes, never
`px`, so the visitor's own browser text-size setting still works.

| Use | Class | Size |
|---|---|---|
| Fine print only (footer legal, QA bar) | `text-sm` | 17.5px |
| Body text, lists, form labels, nav | `text-base` | 20px |
| Lead paragraphs, card text, buttons | `text-lg` / `text-xl` | 22.5 / 25px |
| Card titles, h3 | `text-2xl` | 30px |
| Section headings, h2 | `text-3xl`, `sm:text-4xl` | 37.5 / 45px |
| Page titles, h1 | `text-4xl`, `sm:text-5xl` (home hero up to `sm:text-6xl`) | 45 / 60 / 75px |

- **Nothing smaller than `text-sm`.** `text-xs` is not allowed.
- `text-sm` only for fine print a visitor doesn't need to act on.
- One `h1` per page. Headings go in order (h1, h2, h3) without skipping.
- Headings describe the section in plain words.

## Spacing and line length

- Body line height **1.6** (set on `html`). Headings `leading-tight` (1.25).
- Paragraphs are at most about **70 characters** wide (`p { max-width: 70ch }`
  in `global.css`). Don't override it to make text wider.
- At least one blank line (`mt-4` or more) between paragraphs.
- Layout must survive WCAG text spacing (1.4.12): letter spacing up to 0.12em,
  word spacing 0.16em, line height 1.5 and paragraph spacing 2em, with no
  text cut off. Don't give text boxes fixed heights.

## Style

- Left-aligned body text. Centered text only for short headings, hero and
  call-to-action blocks (three lines or fewer). Never justified.
- Bold for emphasis. Italics only for short phrases, never whole paragraphs.
- ALL CAPS only for short labels (five words or fewer), with `tracking-wide`.
- Plain, warm sentences. Sentence case for headings and buttons.
- No text inside images.

## Links

- Text links use `link` color, **bold and underlined** (the base style for
  `<a>` without classes). Never remove the underline from links in text.
- Link text says where it goes ("Read how it works"), never "click here".

## Buttons and tap targets

- Buttons: at least `text-lg`, `font-semibold` or bolder, padding about
  `px-7 py-4`, rounded `rounded-card`. Main action uses `bg-action
  text-action-contrast`.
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
