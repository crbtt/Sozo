# Notes for Claude

- **When Virginia, or anyone who doesn't code, asks for a website change, follow [docs/UPDATING.md](docs/UPDATING.md):** plain language, a preview first, and nothing goes live until they say "publish". Virginia Corbett is the owner, so a wording change Virginia asks for is approved copy.
- **Commands:** `npm run build` first, then `npm test`, `npm run test:visual`, `npm run test:links`, `npm run check`, `npm run format`. In this repo's cloud sessions set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to the preinstalled Chromium (`/opt/pw-browsers/chromium-*/chrome-linux*/chrome`).
- **Copy is owner-approved.** Don't change wording, punctuation, ® marks or capitalization ("soZo" in prose, "SoZo" where the design uses it). Topic page copy (`src/data/topic-pages.json`, shown on the anxiety, depression, trauma, grief and ADHD pages) is the practice's own text; change it only when the owner asks.
- **No tracking, analytics, embeds or third-party scripts or fonts.** The privacy test enforces this.
- **Never hard-code `/` URLs.** Use `url()` from `src/lib/url.ts` or `Button`/`TextLink`; the site must work under `SITE_BASE=/Sozo` and `/`.
- **Settings:** `SITE_URL` and `SITE_BASE` (env, read in `astro.config.mjs`); `PRE_LAUNCH` (env, default `true`: noindex everywhere and disallow-all robots.txt; set `false` only at launch); `bookingUrl` in `src/config.ts` (empty = book by phone; an `https://` link switches every Book button and hides "Online booking is coming soon").
- **Designs** in `design-source/` are the source of truth. After changing a designed page, run `npm run test:visual` and look at the diff image in `test-results/`.
- **Not designed** (built from existing tokens and components; keep it that way, adding no new colors, fonts, shadows or animation): 404, `/styleguide/`, the open mobile menu, focus styles, and skip link. The background videos have no buttons or controls (owner's request).
- **Structured data** (JSON-LD) comes from `src/lib/schema.ts`: BaseLayout emits the practice and breadcrumbs on every page; pages pass `schema` for a clinician (Person), a service (Service) or the FAQ (FAQPage).
- **Insurance plans and the self-pay rate** live in `src/config.ts` (`insurancePlans`, `selfPayRate`).
- **Search titles and descriptions** live in `src/data/seo.json` (copied from each design file's `<title>` and description). A new page should get an entry there.
- **Hosting files:** `dist/_redirects` and `dist/_headers` are written by `integrations/host-files.mjs` from `src/data/redirects.json`; edit the JSON, never `dist/`. The live address is `https://www.sozowellness.institute` (`canonicalDomain`).
- The crisis notice in the footer must stay on every page, word for word.
