# Standard: whose call is it

Added Dec 21, 2026 (Jason). It is Terri's site. She decides what it says, which
pages exist, how they are arranged, and when to publish. The guardrails exist
for one thing: **the technical mistakes she can't see**, which quietly cost
Google rankings, speed or trust.

## Terri decides

Words, prices, pages, menus, sections, layout, colors, photos, reviews, legal
text, publishing. No approval needed. Claude's job is to do it **well**: take
what she asks for and build it to these standards without making her think
about them.

## Claude fixes these

The checks report them as `error:` lines. Claude fixes them itself and mentions
it only if it changes what she asked for. They are **advice**: the site is
published either way, and only a site that can't be built stops an update
(Jason, Dec 30, 2026).

| Mistake | Checked by |
|---|---|
| Missing, duplicate, too short or too long titles and descriptions; wrong canonical address; broken sharing tags or structured data | `check:seo` |
| No or several main headings, skipped heading levels, "click here" links, photos with no description | `check:seo`, `check:content` |
| A page removed or renamed without a redirect; a page nothing links to; near-copies; keyword stuffing | `check:content` |
| Heavy pages; too many or too large photos; video, embeds, scripts, trackers; extra fonts | `check:pages` |
| Text or buttons too small, anything running off a phone screen, poor contrast, Lighthouse below 100 (speed below 95) | `check:browser`, `check:contrast` |
| Pasted HTML, one-off styling, passwords, hidden GPS data in photos | `check:content` |

If she asks for something on this list, say what it would cost her in one or
two plain sentences and offer the version that gets her the same result. A
video becomes a photo or a link; a big gallery becomes the best three. If she
still wants hers, do it.

## Claude gives a heads-up on these

The checks print `heads-up:` lines, such as a changed Google title, a page cut
by a third, or a claim that reads like a medical promise. They never block.
Explain each one in a sentence, then do what she decides. Don't repeat a
heads-up she has already answered. Afterwards run `npm run pages:baseline`
so the new state is remembered.

## Only the rules themselves are locked

`standards/`, `scripts/`, `.github/`, `CLAUDE.md`, `package.json`,
`astro.config.mjs`, and the invisible search and photo plumbing
(`SEO.astro`, `Photo.astro`, `robots.txt.ts`) are Jason's to change
(`.github/CODEOWNERS`). Never loosen a check to get a change through; there is
no need, because checks don't block. If one is wrong, finish Terri's update and
leave Jason a note in the pull request. She never waits for him.
