# soZo Wellness Institute website

Static site for soZo Wellness Institute (Sewickley, PA), built with [Astro](https://astro.build) from the approved designs in `design-source/`. Plain CSS, no client-side framework, and almost no JavaScript (the mobile menu and the homepage videos only).

- **Preview:** <https://crbtt.github.io/Sozo/> (GitHub Pages, temporary).
- **Live site:** <https://www.sozowellness.institute> on Cloudflare, from launch day. See [docs/DEPLOY.md](docs/DEPLOY.md).
- **Style guide:** `/styleguide/` on any build (not linked from the site, not indexed).

## Setup

Node 22 (see `.nvmrc`) and npm.

```bash
nvm use
```

```bash
npm install
```

```bash
npx playwright install --with-deps chromium
```

## Commands

| Command                           | What it does                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server at http://localhost:4321                                                                            |
| `npm run build`                   | Static build into `dist/`                                                                                      |
| `npm run preview`                 | Serve `dist/` with Astro                                                                                       |
| `npm run check`                   | Type-check (`astro check`)                                                                                     |
| `npm run format`                  | Format with Prettier (`format:check` to verify)                                                                |
| `npm test`                        | Accessibility (axe), keyboard, menu, video, privacy and overflow tests on the build                            |
| `npm run test:visual`             | Compare each designed page at 1360px with its design reference                                                 |
| `npm run test:links`              | Crawl the build and report broken links, anchors and assets                                                    |
| `npm run refs`                    | Re-render the design references into `tests/design-refs/` (CI does this on its own machine before comparing)   |
| `npm run check:site -- <address>` | Check a deployed copy: redirects, headers, 404, robots, crisis notice, no added scripts (see `docs/DEPLOY.md`) |

Tests run against the **build**, so run `npm run build` first. To test the preview's base path, build and test with the same `SITE_BASE`:

```bash
SITE_URL=https://crbtt.github.io SITE_BASE=/Sozo npm run build
```

```bash
SITE_BASE=/Sozo npm run test:links
```

```bash
SITE_BASE=/Sozo npx playwright test
```

Before the first visual run, and whenever a file in `design-source/` changes, render the design references on your own machine. The committed references were drawn on other machines and text anti-aliasing differs between machines, so without this step the visual tests can report differences that aren't real. Redraw them after changing `bookingUrl` in `src/config.ts` too: the designs' "Online booking is coming soon" line is drawn only while booking is by phone, as on the site:

```bash
npm run refs
```

## Project map

```
astro.config.mjs        site/base from SITE_URL/SITE_BASE, PRE_LAUNCH, self-hosted fonts
integrations/host-files.mjs   writes dist/_redirects (from src/data/redirects.json) and dist/_headers (security headers, CSP hashes)
wrangler.jsonc          Cloudflare hosting settings (serve dist/, trailing slashes, 404 page)
src/config.ts           phone, email, address, booking URL, form and portal links, canonical domain
src/data/*.json         all changing content (team, labs, programs, suites, journeys, FAQs, topics, redirects)
src/styles/tokens.css   design tokens (colors, type, spacing, shapes)
src/styles/base.css     element defaults and a few shared classes (.wrap, .section, .h2, .eyebrow…)
src/components/         one .astro file per component, each with its own scoped <style>
src/layouts/BaseLayout.astro   <head>, SEO tags, skip link, header, footer
src/pages/              one file per page; [slug].astro files generate Lab, Suite and topic pages
src/assets/             photos (optimized by astro:assets at build time)
public/                 files served as-is (videos, favicon)
scripts/                design-reference renderer, link checker, test server (applies _redirects and _headers like Cloudflare)
tests/                  Playwright tests and the design references
design-source/          the approved designs (source of truth, not part of the build)
```

## How to…

**Add a data entry.** Edit the JSON in `src/data/`; each file starts with a `_comment` explaining its fields.

- New team member: add a photo to `src/assets/team/` and an entry to `team.json`.
- Program launches: set `comingSoon` to `false` in `programs.json`.
- Online booking: set `bookingUrl` in `src/config.ts` to an `https://` link.

**Add a page.** Create `src/pages/<name>.astro` (or `<folder>/index.astro`), wrap it in `BaseLayout` with a unique `title`, `description` and `path`, and build it from existing components. Add it to `tests/pages.ts` and, if public, to `src/pages/sitemap.xml.ts`.

**Add a component.** Create `src/components/Name.astro` with a short comment saying where it's used, props typed in `interface Props`, and a scoped `<style>` that uses only tokens. Show it on `src/pages/styleguide.astro`.

## Tokens

Every color, size, spacing value and corner radius comes from the designs and lives in `src/styles/tokens.css` as a custom property. Use `var(--color-primary)`, `var(--space-28)`, `var(--leaf-card)` and so on, never raw values. If a design needs a value that isn't a token yet, add the token (with a comment saying where it's used) rather than hard-coding it. `/styleguide/` renders every token with contrast ratios.

## The base-path rule

The site must work at `/Sozo/` (preview) and at `/` (final host). **Never write `href="/…"` or `src="/…"`.**

- Internal links and files in `public/`: `url('/reset-suites/')`, `url('video/hero-stones.mp4')` from `src/lib/url.ts`. `Button` and `TextLink` already apply it.
- Images: import them (`src/lib/images.ts` looks them up by file name) and render with `<Image>` / `<Picture>`.
- Canonical, Open Graph, sitemap and JSON-LD URLs always use `config.canonicalDomain`.

`npm run test:links` under `SITE_BASE=/Sozo` catches mistakes.

## Privacy

No analytics, trackers, embeds or third-party scripts; fonts are self-hosted. The privacy test fails if any page requests another origin.
