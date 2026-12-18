# Build progress

The build follows `docs/claude-code-prompt.md`. `docs/build/pages.json` is the checklist (only `status` and `passes` change). Start each session by reading this file, `pages.json` and `git log`.

## Status

**Session 1 (setup and plan): done. Waiting for the owner's approval of the plan before building.**

Done:
- Read `design-source/README.md`, all 13 design files (markup and scripts) and the five live-site topic pages.
- `docs/build/pages.json`: 13 designed pages, 5 topic pages, 404, style guide and 28 shared components.
- `scripts/render-design-refs.mjs` + `npm run refs`: renders all 13 designs at 1360px into `tests/design-refs/` (committed).

Next (after approval), in order:
1. Scaffold (Astro 7.5.x), tokens, fonts, `url()` helper, test setup
2. Header, footer, mobile menu
3. Homepage
4. Relationship Lab hub + six Lab pages
5. Reset Suites hub + four Suite pages
6. Topic pages
7. 404 + style guide
8. SEO + pre-launch lock
9. Workflows, README, CLAUDE.md, DEPLOY.md

## Decisions

- **Git branch:** this cloud session must push to `claude/charming-rubin-lylf36`, so that branch is used instead of `build-site`. The pull request into `main` comes from it.
- **Reference renders:** the render script also removes the `<video>` elements, so references show the poster images rather than whichever video frame happened to decode. The visual tests run with `prefers-reduced-motion: reduce`, which shows the same posters in the build. Fonts load from Google Fonts during rendering only (refs are a dev tool, not part of the site).
- **Reference heights** are 2–3% shorter than the design tool's `$preview` heights. The `$preview` value is the design-tool frame size, not the content height; the rendered content is what's compared.
- **Playwright** is pinned to 1.63.0 to match the browser preinstalled in the build environment. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can point the scripts at a preinstalled Chromium.
- **Topic pages: "What brings you here?" links.** The design links five items to the old site (`sozowellness.institute/anxiety` etc.). They will link to the new `/therapy/*/` pages instead; the old URLs go into `redirects.json`.
- **Focus ring on dark sections:** `#2B5F65` on `#342F2E` is 1.84:1. The design already uses `#96D0D6` for focus in the homepage hero; that rule is extended to every dark (`#342F2E`) section.
- **Per-page variation kept as data:** the Grounding Suite's closing band is lavender (`#E9E6F0`) where other suites use sage (`#E6EDE8`); Lab pages say "Signature program" (one) vs "Signature programs" (several); the Sound Suite has the Sound Bath instead of "Make it a journey". All kept as designed.

## Open questions (owner)

See the plan reply in the session for the full list. Short form:
1. Topic pages: the live copy has no "what we can work on together" list. Proposed: use the approaches each page's own copy names, word for word; otherwise `[CONTENT NEEDED]`.
2. Live copy typos ("disregulated", "Sozo", "both/either"): keep as written or correct?

## Lighthouse (mobile)

Not run yet.

## Ideas noted, not built

(none yet)
