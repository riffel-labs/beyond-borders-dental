# Beyond Borders Dental website

Static site built with Astro and hand-written CSS, deployed to Cloudflare Pages
by GitHub Actions.

| Environment | Branch | URL | Indexed by search engines |
|---|---|---|---|
| Production | `main` | https://beyond-borders-dental.pages.dev | No (until launch) |
| QA | `qa` | https://qa.beyond-borders-dental.pages.dev | No |
| Preview | any other | `<branch>.beyond-borders-dental.pages.dev` | No |

## Local development

```sh
nvm use          # Node version from .nvmrc
npm ci
npm run dev      # http://localhost:4321
npx astro check  # type-check
npm run build    # output in dist/
```

Simulate an environment: `SITE_ENV=qa npm run build` (`prod`, `qa`, or `preview`).

## How deploys work

`.github/workflows/deploy.yml` runs on every push to every branch:
install → `astro build` (with `SITE_ENV` from the branch) →
`wrangler pages deploy dist --branch=<branch>` → checks, as advice only. The Cloudflare Pages project
uses direct upload (no Git integration); `main` is its production branch.

Secrets (GitHub repo settings): `CLOUDFLARE_API_TOKEN` (Account → Cloudflare
Pages → Edit only) and `CLOUDFLARE_ACCOUNT_ID`.

## Search engine indexing

Every environment is `noindex` with `robots.txt: Disallow: /` until launch.
To launch: set `LAUNCH_APPROVED = true` in `astro.config.mjs` and the repo variable `SITE_LAUNCHED=true`
(`gh variable set SITE_LAUNCHED --body true`), then redeploy `main`. Only
production becomes indexable, and a sitemap is added. Also update `SITE_URL` in
`astro.config.mjs` if a custom domain is attached.

## Branch rules

`main` and `qa` are protected against force pushes and deletion, so history
can't be rewritten. Changes go to `qa`; `qa` is merged into `main` to publish.
Whose call things are: [standards/editing.md](standards/editing.md);
`.github/CODEOWNERS` lists the few guardrail files that are Jason's to change.

## Rolling back

- **Through git (preferred):** `git revert <commit>` on `main`, push. The site
  redeploys in about two minutes.
- **Instant, through Cloudflare:** dashboard → Workers & Pages →
  beyond-borders-dental → Deployments → pick a previous production deployment →
  "Rollback to this deployment". The next push to `main` replaces it.
