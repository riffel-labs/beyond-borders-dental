# Site standards

These are the rules every page and every change on this site must follow.
They are **locked**: change them only when Jason or Terri asks, and record the
change here.

| Standard | What it covers |
|---|---|
| [themes.md](themes.md) | The color themes, what each color is for, light and dark mode, contrast |
| [typography.md](typography.md) | Font, sizes, spacing, line length, links, buttons, readability |
| [seo.md](seo.md) | Search and sharing: speed targets, page header tags, structured data, addresses, content, trust |

The target is **WCAG 2.2 level AA** everywhere, and AAA where these
documents say so. Our visitors are mostly middle-aged and older, so when in
doubt, choose the bigger, plainer, higher-contrast option.

## Review checklist (run on every change)

Before you say a change is ready, check it against each standard:

1. Read every file in this folder. Rules may have been added since last time.
2. Colors: only the role utilities from `src/styles/tokens.css` (`bg-card`,
   `text-heading`, `bg-action`...). No hex values, no Tailwind palette colors
   (`bg-blue-600`), no `bg-white`/`text-black` outside the exceptions in
   [themes.md](themes.md).
3. Every color pairing you used is one of the tested pairs in
   [themes.md](themes.md). Run `npm run check:contrast`; it must pass.
4. Look at the change in **every theme, in light and dark mode**, on a phone
   width (390px) and a desktop width. On the QA site, use the picker in the
   top bar.
5. Typography: sizes, weights, line length, links and buttons follow
   [typography.md](typography.md). Nothing smaller than `text-sm`.
6. Zoom the page to 200%: nothing is cut off, overlaps, or scrolls sideways.
7. Tab through the page with the keyboard: every link and button shows a
   visible focus ring, in order.
8. SEO: `npm run check:seo` passes, and the checklist at the end of
   [seo.md](seo.md) is done (PageSpeed 100 on mobile for new or changed
   pages).
9. In your reply, say which standards you checked and anything that does not
   comply yet.

Automatic checks in the deploy workflow: `astro check`,
`npm run check:contrast` and `npm run check:seo`. Everything else is a manual review.

## Adding a standard

Add a new `.md` file here, list it in the table above, and add any checks to
the checklist.
