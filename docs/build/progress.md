# Build progress

The build follows `docs/claude-code-prompt.md`. `docs/build/pages.json` is the checklist (only `status` and `passes` change). Start each session by reading this file, `pages.json` and `git log`.

## Status

**Build complete.** All 48 entries in `pages.json` pass. Built in the order the prompt sets (scaffold → header/footer/menu → homepage → Labs → Suites → topic pages → 404 and style guide → SEO and pre-launch lock → workflows and docs), with checks after each step.

Since then the site has grown to 48 designed pages (Therapy hub and 28 therapy and area pages, six team bios), each with a design in `design-source/pages/` and a visual test.

Last full run (22 December 2026, both `SITE_BASE=/` and `SITE_BASE=/Sozo`):

- `npm run check` (astro check): 0 errors, 0 warnings
- `npm run format:check`: clean
- `npm run test:links`: no broken links, anchors or assets, nothing outside the base path
- `npx playwright test` (366 tests): axe (390px and 1360px, every page), keyboard, mobile menu, video and reduced motion, privacy (no third-party requests), `noindex` and crisis notice on every page, no horizontal overflow at 390/768/1024/1140/1141/1440, every old-site redirect and security header, no CSP violations
- Visual, 1360px against references from `npm run refs`: all 48 designed pages within 0.45% pixel difference, every page the same height as its design.

`check.yml` runs all of this on every pull request and every push to `main`.

## Decisions

- **Git branch:** this cloud session must push to `claude/charming-rubin-lylf36`, so that branch is used instead of `build-site`. The pull request into `main` comes from it.
- **Reference renders:** the render script also removes the `<video>` elements, so references show the poster images rather than whichever video frame happened to decode. The visual tests run with `prefers-reduced-motion: reduce`, which shows the same posters in the build. Fonts load from Google Fonts during rendering only (refs are a dev tool, not part of the site). The designs' `<sc-if value="{{ bookByPhone }}">` blocks ("Online booking is coming soon") follow `bookingUrl` in `src/config.ts`, as the site does, so redraw the references after changing it.
- **Reference heights** are 2–3% shorter than the design tool's `$preview` heights. The `$preview` value is the design-tool frame size, not the content height; the rendered content is what's compared.
- **Playwright** is pinned to 1.63.0 to match the browser preinstalled in the build environment. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can point the scripts at a preinstalled Chromium.
- **"What brings you here?" links.** The design links five items to the old site (`sozowellness.institute/anxiety` etc.). They will link to the new `/therapy/*/` pages instead; the old URLs go into `redirects.json`.
- **Focus ring on dark sections:** `#2B5F65` on `#342F2E` is 1.84:1. The design already uses `#96D0D6` for focus in the homepage hero; that rule is extended to every dark (`#342F2E`) section.
- **Per-page variation kept as data:** the Grounding Suite's closing band is lavender (`#E9E6F0`) where other suites use sage (`#E6EDE8`); Lab pages say "Signature program" (one) vs "Signature programs" (several); the Sound Suite has the Sound Bath instead of "Make it a journey". All kept as designed.
- **Topic pages** (`/therapy/*/`, not designed): built from the Lab/Suite components. The h1 is the homepage's label for the topic; the hero line under it is the live page's heading. The "What we can work on together" list holds only the approaches each page's own copy names, word for word. "Ways to begin" reuses the homepage's three service descriptions; the closing band reuses "What if feeling better begins today?". Hero photos reuse homepage photos. No `[CONTENT NEEDED]` placeholders were needed.
- **Live-copy wording kept as written** (owner to decide): "disregulated" (depression page), "Sozo" and "both/either" (trauma page). The trauma page also says clients "often experience a reduction in anxiety…", an outcome claim worth a second look.
- **No video pause buttons:** the owner asked for no buttons on the background videos (WCAG 2.2.2 suggests one for motion over five seconds). Videos don't play under reduced motion.
- **Fonts are committed** (`src/assets/fonts/`, with their OFL licenses) and served through Astro's local font provider. Astro's Google provider downloads files without the `prep` table that Google's browser-served files have; on machines that hint fonts (the GitHub runner, many Linux and Android setups) that made all text draw about 3–5% wider than the design, which failed every visual comparison in CI. The committed files are byte-identical to what Google serves browsers.
- **Visual tests in CI:** even with identical fonts, the GitHub runner anti-aliases text slightly differently from the build container (about 1% of pixels), and on the Sound suite page one line wraps differently in both the design and the build. `check.yml` therefore redraws the design references on the runner (`npm run refs`) before comparing, so both sides come from the same machine. The committed references are for local runs.
- **Preview server:** `astro preview` detaches itself in the cloud build environment, so tests use `scripts/serve.mjs`, a tiny dependency-free static server that mimics a static host (base path, trailing-slash redirects, `404.html`).
- **Sitemap** is a 20-line endpoint (`src/pages/sitemap.xml.ts`) rather than `@astrojs/sitemap`, so it can always use the canonical domain and leave out the style guide and 404 without another dependency.
- **robots.txt** only takes effect at a domain root, so on the `/Sozo/` preview `noindex` is what hides the pages.
- **Client portal link** (`clientPortalUrl` in `src/config.ts`) is the practice's TherapyNotes portal; the old `/client-login` address redirects there.

## Lighthouse (mobile, `/Sozo` preview build, served locally)

| Page                             | Performance | Accessibility | Best practices | SEO | LCP   | CLS | TBT   |
| -------------------------------- | ----------- | ------------- | -------------- | --- | ----- | --- | ----- |
| `/`                              | 100         | 100           | 100            | 66  | 1.3 s | 0   | 0 ms  |
| `/relationship-lab/partnership/` | 100         | 100           | 100            | 66  | 0.9 s | 0   | 30 ms |
| `/reset-suites/energy/`          | 100         | 100           | 100            | 66  | 1.7 s | 0   | 0 ms  |

SEO is 66 only because of the deliberate pre-launch `noindex`. Built with `PRE_LAUNCH=false`, SEO is 100 on all three.

## Hosting decisions (December 2026)

- **Host: Cloudflare, Workers with static assets** (free plan), which Cloudflare now recommends over Pages for new static sites. The domain stays registered at Squarespace; only its nameservers move. See `docs/DEPLOY.md`.
- **Canonical address is `https://www.sozowellness.institute`**, matching the old Squarespace site and what search engines already have; the bare domain 301s to www (a Cloudflare Redirect Rule, not code).
- **Redirects cover the whole old site:** all 35 pages in the Squarespace sitemap map to their closest new page. Pages with no new equivalent go to the matching hub or section (`/therapy/`, `/#team`, `/reset-suites/#menu`). The mapping awaits the owner's review.
- **`_redirects` and `_headers` are generated** by `integrations/host-files.mjs` after each build (Astro skips `_` files in `src/pages/`, and the CSP hashes need the built HTML). The build fails on a redirect to a missing page or anchor.
- **Hash-based CSP:** `script-src` lists the SHA-256 of each inline script (two, site-wide) instead of `'unsafe-inline'`. `style-src` keeps `'unsafe-inline'` for `style` attributes and Astro's inline `<style>`.
- **Verified against Cloudflare's runtime** with `wrangler dev` (redirects, trailing slashes, 404, headers, menu and videos under the CSP). The test server mimics the same rules so CI covers them.
