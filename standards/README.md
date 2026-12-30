# Site standards

These are the rules every page and every change on this site must follow.
They are about quality, not permission: Terri decides what the site says and
how it is arranged ([editing.md](editing.md)). Only the rules themselves are
**locked**: change them only when Jason asks, and record the
change here.

| Standard | What it covers |
|---|---|
| [themes.md](themes.md) | The color themes, what each color is for, light and dark mode, contrast |
| [typography.md](typography.md) | Font, sizes, spacing, line length, links, buttons, readability |
| [seo.md](seo.md) | Search and sharing: speed targets, page header tags, structured data, addresses, content, trust |
| [performance.md](performance.md) | Page weight budgets (50 KB goal, 75 KB limit), fonts, no JavaScript |
| [images.md](images.md) | Photos: which are allowed, permission, size, how to add one |
| [content.md](content.md) | Writing pages that rank: titles, headings, links, redirects, trust |
| [editing.md](editing.md) | Whose call is it: what Terri decides, what Claude fixes, heads-ups |

The target is **WCAG 2.2 level AA** everywhere, and AAA where these
documents say so. Our visitors are mostly middle-aged and older, so when in
doubt, choose the bigger, plainer, higher-contrast option.

## Review checklist (run on every change)

Before you say a change is ready, check it against each standard:

1. Read every file in this folder. Rules may have been added since last time.
2. Colors: only the role variables from `src/styles/tokens.css`
   (`var(--color-card)`, `var(--color-heading)`...). No hex values outside
   `tokens.css`, no white or black outside the exceptions in
   [themes.md](themes.md).
3. Every color pairing you used is one of the tested pairs in
   [themes.md](themes.md). Run `npm run check:contrast`.
4. Look at the change in **every theme, in light and dark mode**, on a phone
   width (390px) and a desktop width. On the QA site, use the picker in the
   top bar.
5. Typography: sizes, weights, line length, links and buttons follow
   [typography.md](typography.md). Nothing smaller than 0.875rem.
6. Zoom the page to 200%: nothing is cut off, overlaps, or scrolls sideways.
7. Tab through the page with the keyboard: every link and button shows a
   visible focus ring, in order.
8. SEO: `npm run check:seo` passes, and the checklist at the end of
   [seo.md](seo.md) is done (PageSpeed 100 on mobile for new or changed
   pages).
9. Performance: `npm run check:pages` passes, and the checklist in
   [performance.md](performance.md) is done.
10. Content and photos: `npm run check:content` passes, and the checklists in
    [content.md](content.md) and [images.md](images.md) are done.
11. Browser: `npm run check:browser` passes. Explain any `heads-up:` lines to
    Terri.
12. In your reply, say which standards you checked and anything that does not
   comply yet.

**The checks are advice** (Jason, Dec 30, 2026). Fix what they find, but they
never stop Terri from updating or publishing. Only a site that can't be built
does.

Automatic checks in the deploy workflow, run after the site is published: `astro check`,
`npm run check:contrast`, `npm run check:seo`, `npm run check:pages`,
`npm run check:content` and `npm run check:browser`.
`npm run check:all` runs them all locally. Everything else is a manual review.

## Adding a standard

Add a new `.md` file here, list it in the table above, and add any checks to
the checklist.
