# Standard: color themes

The site has several color themes. Each theme has a **light** and a **dark**
version. Dark mode switches on automatically for visitors whose phone or
computer is set to dark (`prefers-color-scheme`). The default theme is set in
`src/data/themes.ts`.

Source of truth: `src/styles/tokens.css`. The tables below mirror it; if they
ever disagree, fix whichever is wrong and tell Jason.

## Rules

1. **Use color roles, not colors.** CSS uses role variables such as
   `--color-surface`, `--color-card`, `--color-ink`, `--color-muted`,
   `--color-heading`, `--color-brand` / `--color-brand-contrast`,
   `--color-action` / `--color-action-contrast`, `--color-accent`,
   `--color-link`, `--color-deep`. Borders and soft fills use `--line` and
   `--tint`, mixed from those roles in `site.css`. Never a hex value or a
   palette color in a component or page.
2. **Only tested pairs.** Text may sit only on the backgrounds it was tested
   against:

   | Text | Allowed backgrounds |
   |---|---|
   | `ink`, `muted`, `heading`, `accent`, `link` | `surface`, `card` |
   | `brand-contrast` (white) | `brand` |
   | `action-contrast` | `action` |
   | white, white/70 and up | `deep`, `brand` |
   | `brand` | white (the white button on a brand band) |
   | `preview-ink` | `preview` (QA bar only) |

3. **Contrast minimums** (WCAG 2.2):
   - All text: at least **4.5:1** (AA, 1.4.3). Body text in every theme
     reaches **7:1** (AAA, 1.4.6), and new themes must too.
   - Icons, input borders, focus rings and other things people must see:
     at least **3:1** against what is next to them (1.4.11).
   - Decoration-only colors (gold stars, mint shapes) may be lighter, but
     must never carry meaning or text.
4. **Never rely on color alone.** Links are underlined; errors, the current
   page and required items also use text, weight or an icon (1.4.1).
5. **Dark mode is the same theme at night**, not a different look: same roles,
   same layout. Dark backgrounds are near-black tinted with the theme's hue
   (never pure `#000`); text is off-white (never pure `#fff` on pure black).
   Buttons flip to a light fill with dark text.
6. **Every theme defines every role** in three blocks in `tokens.css`: light,
   `prefers-color-scheme: dark`, and `[data-mode="dark"]` (the last two
   identical). `npm run check:contrast` enforces this and the ratios.
7. **Allowed fixed colors**: white background with brand text (the white button on a
   brand band) and white text on `brand`/`deep`. Nothing else.
8. The QA bar color (`preview`) is not part of any theme and never appears on
   the live site.

## Adding or changing a theme

1. Add its three blocks to `src/styles/tokens.css` (copy an existing theme).
2. Add it to `THEMES` in `src/data/themes.ts`, so it shows in the QA picker.
3. Run `npm run check:contrast` until it passes, then add its table below.
4. Check it in light and dark on QA before telling anyone it is ready.

## The themes

### A. Terri's colors

Terri's own purple and green from her brand sheet. The only change: greens darkened so buttons and links pass contrast. Her bright greens (#0DB26B, #23B979), mint #7AD0AC and gold #FFB81F fail as text on light backgrounds. In light mode they may appear only as decoration, never as text or button colors. (Mint is fine as text in dark mode.)

| Role | Used for | Light | Dark |
|---|---|---|---|
| `surface` | Page background | `#F7F2F9` | `#17131A` |
| `card` | Cards and white sections | `#FFFFFF` | `#251D2B` |
| `ink` | Body text | `#1F1F1F` | `#EDE8F0` |
| `muted` | Secondary text | `#4A4A4A` | `#C4BCCA` |
| `heading` | Headings, brand-colored text | `#7C5193` | `#D3B4E2` |
| `brand` | Filled bands (hero, call-to-action) | `#7C5193` | `#4E3260` |
| `brand-contrast` | Text on brand | `#FFFFFF` | `#FFFFFF` |
| `action` | Main buttons | `#0A7A4C` | `#7AD0AC` |
| `action-contrast` | Text on buttons | `#FFFFFF` | `#0E2A1E` |
| `accent` | Small highlights: checkmarks, labels, logo "Dental" | `#117045` | `#7AD0AC` |
| `link` | Text links | `#117045` | `#7AD0AC` |
| `deep` | Footer background (white text) | `#2E1F38` | `#0E0B10` |

### B. Navy and teal

Navy and teal. Calm and trustworthy, like a hospital or bank. Purple only in the logo.

| Role | Used for | Light | Dark |
|---|---|---|---|
| `surface` | Page background | `#FAF7F2` | `#0F1722` |
| `card` | Cards and white sections | `#FFFFFF` | `#1A2533` |
| `ink` | Body text | `#2A2A2A` | `#E8EDF2` |
| `muted` | Secondary text | `#4B5563` | `#B8C2CE` |
| `heading` | Headings, brand-colored text | `#1E3A5F` | `#A9C7E8` |
| `brand` | Filled bands (hero, call-to-action) | `#1E3A5F` | `#22406A` |
| `brand-contrast` | Text on brand | `#FFFFFF` | `#FFFFFF` |
| `action` | Main buttons | `#0F766E` | `#5EC8BD` |
| `action-contrast` | Text on buttons | `#FFFFFF` | `#0B2220` |
| `accent` | Small highlights: checkmarks, labels, logo "Dental" | `#0F766E` | `#5EC8BD` |
| `link` | Text links | `#0F766E` | `#5EC8BD` |
| `deep` | Footer background (white text) | `#13263D` | `#0A1018` |

### C. Plum and sage (default)

Her purple and green, deepened and warmed. Personal rather than clinical.

| Role | Used for | Light | Dark |
|---|---|---|---|
| `surface` | Page background | `#F7F3EE` | `#1A1517` |
| `card` | Cards and white sections | `#FFFFFF` | `#261E24` |
| `ink` | Body text | `#2A2A2A` | `#EFE9E4` |
| `muted` | Secondary text | `#4F4A45` | `#C9C0B8` |
| `heading` | Headings, brand-colored text | `#5B2F72` | `#D9B8E8` |
| `brand` | Filled bands (hero, call-to-action) | `#5B2F72` | `#4A2A5C` |
| `brand-contrast` | Text on brand | `#FFFFFF` | `#FFFFFF` |
| `action` | Main buttons | `#2F6B4F` | `#9CCDB2` |
| `action-contrast` | Text on buttons | `#FFFFFF` | `#14291F` |
| `accent` | Small highlights: checkmarks, labels, logo "Dental" | `#9A4508` | `#F2A65A` |
| `link` | Text links | `#2F6B4F` | `#9CCDB2` |
| `deep` | Footer background (white text) | `#2B1A33` | `#110D0F` |

All ratios for every pair are printed by `npm run check:contrast`. As of
Dec 2026 the lowest text pair in any theme is 5.1:1 (light mode), and every
dark mode pair is above 7:1.
