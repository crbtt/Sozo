# Prompt for Claude Code: build the soZo Wellness Institute website

> **How to use**
> 1. Open Claude Code in this repository (`github.com/crbtt/Sozo`) and paste everything between the two lines below. Claude Code reads the designs, writes a plan and a page checklist, then **stops for your OK**.
> 2. Reply with approval (or changes). It then builds page by page, committing as it goes.
> 3. If the session ends or gets long, start a fresh one and paste the short **resume prompt** at the bottom of this file. The build keeps its own progress notes, so nothing is lost.

---

<context>
**soZo Wellness Institute** is a holistic mental health practice in Sewickley, Pennsylvania. It offers therapy and psychiatric care, the SoZo Relationship Lab® and the SoZo Reset Suites wellness center, and serves Sewickley, Wexford and Cranberry.

The owner has approved a finished design. You are turning it into a fast, accessible, maintainable static website.

Who will use what you build:
- **The front-end team** will review, tweak and extend the site. For now they preview it on **GitHub Pages** at `https://crbtt.github.io/Sozo/`. That is a temporary preview; the final host hasn't been chosen. So the code has to be easy to read and change, and nothing in it should depend on GitHub Pages.
- **The owner** is not technical and will ask Claude for small changes later ("add a therapist", "turn on online booking"). Content that changes has to live in obvious data files.
- **Visitors** are often people in distress looking for mental health care. Clarity, accessibility, privacy and the crisis notice matter more than anything decorative.
</context>

<goal>
Build all pages listed in `<pages_to_build>`, deploy a preview to GitHub Pages and hand the front-end team a codebase they can work in.

**This is a faithful build of an approved design, not a redesign.** At 1360px wide, each designed page should look like its design file: same copy, section order, colors, type and spacing. When you're unsure, match the design.

You're done when every item in `docs/build/pages.json` is marked passing under the checks in `<verification>`, and everything in `<definition_of_done>` is true.
</goal>

<source_of_truth>
Everything you need is in `design-source/`. Read `design-source/README.md` first. It explains the design files' template format, maps each design file to its URL and lists every image and video.

- **Copy:** use the words in the design files exactly, including punctuation, ® marks, capitalization ("soZo" in prose, "SoZo" where the design uses it) and phone numbers. Copy is owner-approved, so leave it as written even where you'd phrase it differently. The design files' `<title>` elements describe the design ("…homepage, stacking stones video"); they are not page titles. Write real page titles and meta descriptions from each page's own copy.
- **Visual values:** take colors, font sizes, weights, line heights, spacing, border radii and breakpoints from the inline styles and `<helmet>` CSS. Turn repeated values into design tokens (CSS custom properties). Every value in the build should trace back to a token or to the design. The palette has about 20 colors; the most used are `#342F2E` (text), `#2B5F65` (primary), `#FBFBFA` (page), `#C9CFCB`, `#96D0D6`, `#59524F`, `#A3B5A8` and `#B9B2D1`. Confirm and complete this list from the files.
- **Lists and logic:** most lists are already written out in the markup. Each file's `<script type="text/x-dc">` still holds logic that matters: video play and pause, and the `bookHref` rule (an online booking link is used only if it starts with `https://`; otherwise Book buttons call `tel:+14122138195` and the "coming soon" line shows). Read the scripts.
- **Header CTA varies by section.** For example, the Reset Suite pages use "Book a Reset Suite" where the homepage uses "Find your therapist". Read each page's header rather than assuming they're the same.
- **Mobile menu:** below 1140px the design swaps the nav for a `<details class="phone">` "Menu" dropdown. Build from that design; see `<links_and_actions>` for the accessibility work it needs.
- **Shared parts:** the header, footer, "Explore the other labs/suites", the "Your journey to healthier relationships" band, the CTA bands and the cards repeat across pages. Build each once as a component.
- **Rendering the designs for comparison:** the design files don't open correctly as-is, but they render faithfully once the design-tool wrapper is removed. Write `scripts/render-design-refs.mjs`. It copies each design file to a temp file next to the original, so relative asset paths still work. In the copy it removes `<script src="./support.js">` and the `<script type="text/x-dc">` block, unwraps `<x-dc>` and `<helmet>`, replaces `{{ bookHref }}` with `tel:+14122138195` and other `{{ … }}` placeholders with empty strings, and keeps the content of `<sc-if>` blocks. It then screenshots each page with Playwright at 1360px, full page, into `tests/design-refs/` (committed). These screenshots are the reference you compare against. Delete the temp copies afterwards.
</source_of_truth>

<tech_stack>
- **Astro**, latest stable (v7 when this was written; check the docs), with fully static output.
- **Plain CSS** with custom properties: a `tokens.css`, a small base stylesheet and scoped `<style>` in components. No Tailwind, no UI kit, no client-side framework. Simple CSS and Astro components are what the front-end team and future Claude sessions can change quickly and safely.
- **JavaScript** only where a page needs behavior: the mobile menu, the video pause control and reduced-motion handling. Vanilla, small, inline or in one module. Use native `<details>` for FAQs.
- **Fonts:** self-host Libre Bodoni (400, 400 italic) and Figtree (400, 500, 600) with Astro's built-in Fonts API (`fontProviders.google()` downloads them at build time). Preload only the fonts used above the fold. Set `font-display: swap` with metric-matched fallbacks to limit layout shift.
- **Images:** use `astro:assets` (`<Image>`/`<Picture>`) for responsive `srcset`, AVIF/WebP, explicit width and height, and lazy loading below the fold. The first visible image on each page gets `loading="eager"` and `fetchpriority="high"`.
- **Content in data files:** put team members, programs (with a `comingSoon` flag), labs, suites, FAQs, hours, contact details and links in `src/data/*.json` or Astro content collections with schemas. Then "move Rediscovering Us off Coming soon" or "add a new therapist" means editing one file.
- **Settings** in one `src/config.ts`: `bookingUrl` (empty for now), the Google Form URL, the client portal URL, phone, email, address, the canonical domain `https://sozowellness.institute`, and `PRE_LAUNCH` (read from the environment, `true` unless set to `false`).
- **Host-agnostic base path:** read `site` and `base` in `astro.config.mjs` from `SITE_URL` and `SITE_BASE`. The preview uses `https://crbtt.github.io` and `/Sozo`; a future host will likely use `/`. Every internal URL goes through the base: links, images, videos, posters, favicon, logo, homepage `#anchor` links and 404 links. Use asset imports and one `url()` helper built on `import.meta.env.BASE_URL`. A hard-coded `href="/…"` works locally but breaks on the preview, so the link check in `<verification>` runs under `/Sozo/`. Canonical tags, Open Graph URLs, the sitemap and JSON-LD always use the canonical domain, not `site`.
- **URLs:** set `trailingSlash: 'always'` and `build.format: 'directory'`, and keep every URL lowercase (many static hosts are case-sensitive).
- **Tooling for the team:** `astro check`, Prettier with the Astro plugin, Playwright and `@axe-core/playwright`. Pin Node with `.nvmrc` and `engines`. Commit the lockfile.
- Add a dependency only when it clearly earns its place, and say why in the commit message.
</tech_stack>

<pages_to_build>
1. **The 13 designed pages**, at the URLs listed in `design-source/README.md`.
2. **Five topic pages** that the homepage's "What brings you here?" list links to: Anxiety and stress, Depression and mood, Trauma and healing, Grief and loss, ADHD. Put them at `/therapy/anxiety/`, `/therapy/depression/`, `/therapy/trauma/`, `/therapy/grief/` and `/therapy/adhd/`. No design exists for these, so build one topic-page template from the Lab sub-page layout: hero, "what we can work on together", ways to begin, CTA band and footer.
   - Take the wording from the matching pages on the current live site: https://sozowellness.institute/anxiety, /depression-therapy, /trauma-therapy, /grief-therapy and /adhd-treatment. Copy it faithfully and add nothing: no clinical claims, statistics or promised outcomes. Content on a mental health site has to come from the practice.
   - If a page can't be fetched or has too little copy, use clearly marked `[CONTENT NEEDED: …]` placeholders and list them in the final report.
   - The homepage items Relationships, Life transitions and Emotional overwhelm have no old-site pages. Keep them exactly as designed.
3. **A 404 page** in the site's style, linking to the homepage and the phone number.
4. **A style guide at `/styleguide/`** for the front-end team: every token (color swatches with hex values and contrast notes, the type scale, spacing) and every component with its variants, rendered with real data. It has `noindex`, stays out of the sitemap and isn't linked from the site's navigation.

**Extending the design.** The topic pages, 404, style guide, mobile menu states, focus styles and the video pause control have no exact design. Build them only from the existing tokens, components and layouts, so they look as if the same designer made them. Reuse existing type styles, colors, radii and spacing, and add no new fonts, colors, gradients, shadows or animation. A design system without guidance drifts toward a generic look; a new element that adds nothing new to the system is what keeps the site coherent.
</pages_to_build>

<links_and_actions>
- **"Find your therapist" and "Schedule a (relationship) consultation"** go to the existing Google Form, exactly as in the design, using the config value.
- **Reset Suite booking:** keep "Call (412) 213-8195 to book. Online booking is coming soon." and the phone buttons as designed. When `bookingUrl` is set to an `https://` link, every Book button uses it and the "coming soon" line disappears, matching the design's `bookHref` logic.
- **Client portal** (`https://sozowellness.institute/client-login`) and Instagram stay external links, taken from config. `/client-login` is on the current site and won't exist once the domain moves. Flag in the final report that the owner needs the portal's real URL from its provider.
- Every `tel:` and `mailto:` link works.
- **Homepage anchors** (`#therapy`, `#approach`, `#team`, `#start`, `#reset`, `#relationships`, `#faq`) work from every page's header. Use `scroll-margin-top` so headings aren't hidden under the header.
- **Mobile menu:** start from the design's `<details>` dropdown. Make it close on Escape, on an outside click and after a link is chosen; return focus to the toggle; give the toggle a clear accessible name; and keep 44px targets. It must work without JavaScript, which `<details>` already gives you.
</links_and_actions>

<media>
- **Homepage videos:** `hero-stones.mp4` (poster `hero-stones-candles.jpg`) and `lavender.mp4` (poster `lavender-sunset.jpg`) play muted, looping and inline, without controls, as the design's script does. With `prefers-reduced-motion: reduce`, show the poster and don't autoplay, and respond if the setting changes. Add a visible, keyboard-reachable pause/play button to the hero video (WCAG 2.2.2). Hide decorative videos from screen readers.
- The hero poster is the likely LCP element: give it a high fetch priority, and use `preload="none"` or `metadata` on the below-the-fold video.
- Keep all alt text from the design.
- Use the logo file `sozo-logo.png` as-is, because it is the brand's official mark.
</media>

<quality_bar>
- **Fidelity:** each designed page matches its reference screenshot at 1360px (see `<verification>`).
- **Responsive:** check 390, 768, 1024, 1140, 1141 and 1440px. Nothing scrolls sideways, grids stack sensibly, text never overlaps media, and touch targets are at least 44px.
- **Accessibility, WCAG 2.2 AA:**
  - semantic landmarks and a skip link
  - one `<h1>` per page and a logical heading order
  - visible focus styles that the sticky header never covers (2.4.11)
  - 4.5:1 contrast for text, 3:1 for UI parts
  - real `<a>` and `<button>` elements
  - `lang="en"`
  - If a design color fails contrast, use the nearest shade that passes, and list every change in the final report.
- **Performance** (Core Web Vitals "good" thresholds): LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms. Aim for Lighthouse 90+ in all four categories on mobile. Ship no JavaScript on pages that don't need it.
- **SEO:**
  - a unique title and meta description per page, Open Graph and Twitter tags, a canonical URL and a sitemap
  - `MedicalBusiness` JSON-LD with the address, phone and hours from the footer (Monday to Friday, 9 am to 8 pm)
  - **Pre-launch lock:** while `PRE_LAUNCH` is true, every page carries `noindex` and `robots.txt` disallows everything. The preview is public to anyone with the link, so it must stay out of search engines until launch.
- **Valid output:** `astro check` passes with no errors, and the built HTML has no duplicate IDs or broken ARIA references.
</quality_bar>

<privacy_and_safety>
- Add no analytics, tracking pixels, chat widgets, embeds or third-party scripts. Visitors to a mental health site shouldn't be tracked unless the owner explicitly decides to allow it. After the build, the site should make no third-party requests except the external links people click.
- No form on this site collects health information. Intake stays in the Google Form.
- Keep the crisis notice in every footer exactly as designed ("We don't provide emergency care through this site… call or text 988… or call 911 in an emergency").
</privacy_and_safety>

<preview_hosting>
GitHub Pages is a **temporary preview** so the front-end team can see and review the site. Keep hosting details out of the app code; everything host-specific lives in the workflow and the docs.

- **`.github/workflows/deploy.yml`** follows Astro's official GitHub Pages guide; check it for current action versions (at the time of writing: `actions/checkout@v7`, `withastro/action@v6` and `actions/deploy-pages@v5`).
  - It runs on push to `main` and on `workflow_dispatch`.
  - permissions: `contents: read`, `pages: write`, `id-token: write`
  - the `github-pages` environment, and a `pages` concurrency group
  - `env`: `SITE_URL=https://crbtt.github.io`, `SITE_BASE=/Sozo`, `PRE_LAUNCH=true`
- **`.github/workflows/check.yml`** runs on pull requests: install, `astro check`, build under `/Sozo`, then the link check, axe and visual tests. It uploads the built `dist/` and the Playwright report as workflow artifacts, so reviewers can download and look at a PR's build before it merges.
- **`src/data/redirects.json`** maps old-site paths to new ones. Include at least `/anxiety`, `/depression-therapy`, `/trauma-therapy`, `/grief-therapy` and `/adhd-treatment`. It's data for the final host to turn into real 301 redirects; generate nothing from it now.
- **`docs/DEPLOY.md`**, in plain English:
  1. *Turning on the preview:*
     - GitHub Pages on a private repo needs a paid GitHub plan (GitHub Pro for a personal account), or the repo has to be public.
     - Settings → Pages → Source → **GitHub Actions**, run the workflow, open `https://crbtt.github.io/Sozo/`.
     - The preview is public to anyone with the link.
     - Only `main` deploys by default; explain how to let another branch deploy in the `github-pages` environment's settings, if the team wants that.
  2. *Moving to the final host (later):*
     - Build with `npm run build`; the output in `dist/` is plain static files.
     - Set `SITE_URL=https://sozowellness.institute`, `SITE_BASE=/` and `PRE_LAUNCH=false`.
     - Turn `redirects.json` into the host's 301 rules.
     - Recommended security headers: a CSP that matches the site's self-only assets, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and frame-ancestors.
     - Point the domain at the new host and submit the sitemap in Google Search Console.

You may push branches and open the pull request. Leave accounts, payments, repository settings, DNS and the live site to the owner.
</preview_hosting>

<team_handoff>
- **`README.md`** for developers:
  - setup with Node and npm
  - `npm run dev`, `build`, `preview`, `check`, `test`, `test:visual`, `refs`
  - a project map
  - how to add a page, a component or a data entry
  - how tokens work
  - the base-path rule
  - where the style guide is
- **`CLAUDE.md`**, short, for future Claude sessions. Include only what can't be learned by reading the code: the exact commands; copy is owner-approved, so don't change wording; no tracking or third-party scripts; never hard-code `/` URLs; the `PRE_LAUNCH`, `SITE_URL`, `SITE_BASE` and `bookingUrl` settings; and what isn't designed yet. Leave out anything the code already makes obvious.
- **Tests stay in the repo** so the team can rerun them: the Playwright visual tests against `tests/design-refs/`, the axe test and the link check.
</team_handoff>

<verification>
Give yourself pass/fail checks and run them; don't judge by eye alone.

1. **Visual fidelity:** for each designed page, screenshot your build at 1360px and compare it with its reference in `tests/design-refs/` using a pixel diff (Playwright's `toHaveScreenshot` or `pixelmatch`). Look at the diff image itself, not just the number. Fix real differences in copy, order, spacing, size and color. Small differences from font rendering or image re-encoding are fine, so set a tolerance and explain it in the test file.
2. **Mobile:** screenshot every page at 390px and look at each one for overflow, cramped spacing, broken stacking and menu behavior.
3. **Links:** serve `dist/` under `/Sozo/` and crawl it with a link checker. There should be no broken internal links, anchors or asset URLs. Then build once with `SITE_BASE=/` and check again.
4. **Accessibility:** run axe on every page at 390px and 1360px, then tab through the homepage and one Lab page by keyboard: skip link, menu, focus visibility, video pause.
5. **Performance:** run Lighthouse (mobile) on the homepage, one Lab page and one Suite page, and record the scores.
6. **Privacy:** confirm no request leaves the site's origin while each page loads.

Keep tests as they're written: if one fails, fix the site, or ask me if you think the test is wrong. A page counts as passing only after its checks have actually run and passed.
</verification>

<how_to_work>
**Investigate before acting.** Read `design-source/README.md`, every design file (scripts included) and the live-site topic pages before writing code. Base decisions on files you've opened rather than on assumptions. Make independent reads and checks in parallel. Subagents work well for reading the 13 design files and for an independent review at the end. Do the building yourself, so the components stay consistent.

**Session 1: set up, plan and stop.**
1. Create `docs/build/pages.json`: one entry per page and per shared component, with `"url"`, `"design"`, `"status"` and `"passes": false`. Change only the `status` and `passes` fields after that, so the list stays a reliable record.
2. Create `docs/build/progress.md`: what's done, what's next, decisions made and open questions.
3. Render the design references (`npm run refs`) and commit them.
4. Reply with a short plan, then **stop and wait for my approval**. The plan covers:
   - the site structure
   - the components you'll extract
   - the token list, with hex values and the type scale
   - the data files
   - anything ambiguous in the design and the assumption you'll make for each
   - any color likely to fail contrast

**Building, after approval.** Work in this order, one step at a time. After each step, run its checks, update `pages.json` and `progress.md`, and commit with a clear message.
1. scaffold, tokens, fonts, the `url()` helper and the test setup
2. header, footer and mobile menu
3. homepage
4. Relationship Lab hub and the six Lab pages
5. Reset Suites hub and the four Suite pages
6. topic pages
7. 404 and style guide
8. SEO and the pre-launch lock
9. workflows, README, CLAUDE.md and DEPLOY.md

Finish a step before you start the next. If a session runs low on context, finish and commit the current step and update `progress.md`; a fresh session will continue from there.

**Starting any later session:** read `progress.md`, `pages.json` and `git log`; run `npm run build` and the tests to confirm nothing is broken; then continue with the next unfinished item.

**Scope:** build what this prompt asks for. Keep the code simple and direct, with no abstractions for hypothetical future needs. If something seems worth adding, note it in `progress.md` and the final report instead of building it.

**Git:** work on a branch named `build-site`, push it, and open a pull request into `main` when everything passes.
</how_to_work>

<definition_of_done>
- Every entry in `docs/build/pages.json` has `"passes": true`.
- `astro check`, the build, the link check (under `/Sozo/` and `/`), axe and the visual tests all pass in `check.yml` on the pull request.
- Lighthouse mobile scores are recorded in `progress.md`.
- `README.md`, `CLAUDE.md`, `docs/DEPLOY.md` and `/styleguide/` exist and are accurate.
- No third-party requests, `noindex` on every page, and the crisis notice in every footer.
- Temporary files and scripts you made for yourself are removed.
</definition_of_done>

<final_report>
When you're finished, write a short plain-English summary for me, the owner:
- what was built, the pull request link, and how to see the preview (the steps in `docs/DEPLOY.md`)
- every `[CONTENT NEEDED]` placeholder and anything that doesn't match the design exactly, with the reason
- every color changed for contrast (old and new hex)
- Lighthouse scores
- the changes I'll most likely want later, and which file covers each: adding a team member, turning on online booking, moving a program off "Coming soon", the client portal link, and moving to the final host
</final_report>

---

## Resume prompt (paste into a fresh session to continue the build)

```
Continue building the soZo website from docs/claude-code-prompt.md. Read docs/build/progress.md, docs/build/pages.json and git log first, then run the build and tests to confirm the current state. Pick the next unfinished item, build it, run its checks, update the progress files and commit. Keep going until everything passes or you need a decision from me.
```
