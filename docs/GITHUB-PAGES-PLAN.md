# Plan: GitHub Pages preview for the front-end team

GitHub Pages is a **temporary preview**, so the front-end team can see and review the site while it's being built and refined. The final host hasn't been chosen yet. The site is built as plain static files that any host can serve.

## Where things stand

- The repo has the approved designs and assets (`design-source/`). No site code yet.
- The build prompt, `docs/claude-code-prompt.md`, now covers:
  - building the site
  - deploying the preview to GitHub Pages
  - preparing the handoff to whichever host comes next

## Decision needed before the first preview

The repo `crbtt/Sozo` is **private**. GitHub Pages on a private repo needs a paid plan (GitHub Pro, about $4/month, for a personal account). The free alternative is making the repo public, which exposes `design-source/` and the history.

Either way, the preview site can be opened by anyone with the link. The build adds `noindex` to every page and a disallow-all `robots.txt`, so search engines stay away, but GitHub Pages has no password protection.

## Steps

1. Choose GitHub Pro or a public repo (above).
2. Run the build prompt in Claude Code. It plans, stops for approval, then builds on a `build-site` branch and opens a pull request.
3. Each pull request runs checks: build, links, accessibility and design comparison. Its built site can be downloaded from the workflow run.
4. Merge to `main`. Then go to **Settings → Pages → Source → GitHub Actions**.
5. The workflow publishes to `https://crbtt.github.io/Sozo/`. Every later push to `main` updates it.

## Built in so moving hosts later is easy

- The site's address and base path come from two settings (`SITE_URL`, `SITE_BASE`), so the same code works at `/Sozo/` and at `/`.
- `PRE_LAUNCH` switches search indexing on in one place.
- Old-site redirects are kept as data in `src/data/redirects.json`, ready to become the final host's 301 rules.
- `docs/DEPLOY.md` will list the build settings, redirects and recommended security headers for the final host.
- Nothing in the app code depends on GitHub.
