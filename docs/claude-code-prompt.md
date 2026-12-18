# Prompt for Claude Code: build the soZo Wellness Institute website

> **How to use:** open Claude Code in this repository (`github.com/crbtt/Sozo`) and paste everything below the line. Claude Code will plan the work and wait for your OK before it builds.

---

<role_and_goal>
You are building the production website for **soZo Wellness Institute**, a holistic mental health practice in Sewickley, Pennsylvania. It offers therapy and psychiatric care, the SoZo Relationship Lab® and the SoZo Reset Suites wellness center, and serves Sewickley, Wexford and Cranberry.

The design is finished and approved by the owner. Your job is to turn it into a fast, accessible, maintainable static website that looks the same as the design at desktop width and works well on phones. **This is a faithful build of an approved design, not a redesign.** When you're unsure, match the design.
</role_and_goal>

<source_of_truth>
Everything you need is in `design-source/`. Read `design-source/README.md` first. It explains the template format of the design files, maps each design file to its URL and lists every image and video.

- **Copy:** use the words in the design files exactly, including punctuation, ® marks, capitalization ("soZo" in prose, "SoZo" where the design uses it) and phone numbers. Don't rewrite, shorten or "improve" any copy.
- **Visual values:** take colors, font sizes, weights, line heights, spacing, border radii and section order from the inline styles and `<helmet>` CSS in each design file. Turn the repeated values into design tokens (CSS custom properties) instead of guessing new ones.
- **Data in scripts:** many lists (suites, labs, programs, team, FAQs, concerns) are defined in each file's `renderVals()` script, not in the markup. Read the scripts.
- **Shared parts:** the header, footer, "Explore the other labs", the "Your journey to healthier relationships" band, the CTA bands and the cards repeat across pages. Build each one once as a reusable component.
</source_of_truth>

<tech_stack>
Use **Astro** (latest stable) and generate a fully static site. Use plain CSS with custom properties: no Tailwind, no UI framework and no client-side JavaScript framework. Add small vanilla JS only where a page truly needs it, such as the mobile menu. Use native `<details>` for FAQs.

Why: the owner will make future changes by asking Claude, so the code has to be simple, readable and quick to edit. Static output also keeps the site fast, cheap to host and low-maintenance.

Keep content that will change in **one obvious place**: `src/data/*.json` or Astro content collections for team members, programs (with a `comingSoon` flag), labs, suites, FAQs, hours and contact details. Then a request like "move Rediscovering Us off Coming soon" or "add a new therapist" means editing one data file.
</tech_stack>

<pages_to_build>
1. The 13 designed pages, at the URLs listed in `design-source/README.md`.
2. **Five topic pages that the homepage's "What brings you here?" list links to: Anxiety and stress, Depression and mood, Trauma and healing, Grief and loss, ADHD.** No design exists for these yet. Build one shared topic-page template in the same visual language as the Lab sub-pages: hero, "what we can work on together", ways to begin, CTA band and footer.
   - Take the wording from the matching pages on the current live site (https://sozowellness.institute/anxiety, /depression-therapy, /trauma-therapy, /grief-therapy, /adhd-treatment). Copy it faithfully; don't add clinical claims, statistics or promises of outcomes.
   - Give these pages new-site URLs such as `/therapy/anxiety/`.
   - If a page can't be fetched, or there's too little copy, build the page with clearly marked `[CONTENT NEEDED: …]` placeholders and list them in your final report. Never invent content for a mental health practice.
   - The homepage list items for Relationships, Life transitions and Emotional overwhelm have no old-site pages. Keep them as they are in the design.
3. A simple **404 page** in the site's style, linking to the homepage and phone number.
</pages_to_build>

<links_and_actions>
- **"Find your therapist" and "Schedule a (relationship) consultation"** link to the existing Google Form exactly as in the design. Store that URL in one config value.
- **Reset Suite booking:** online booking isn't ready. Keep "Call (412) 213-8195 to book. Online booking is coming soon." and the phone buttons as designed. Store the booking link in one config value (`bookingUrl`, empty for now). When it's set, every "Book" button should use it automatically, the way the design's `bookHref` logic does, and the "coming soon" line should disappear.
- **Client portal** (`https://sozowellness.institute/client-login`) and Instagram stay external links. Make every `tel:` and `mailto:` link work.
- **In-page anchors** on the homepage (`#therapy`, `#approach`, `#team`, `#start`, `#reset`, `#relationships`, `#faq`) must work from every page's header.
- Use a **mobile navigation menu** that's keyboard and screen-reader accessible. The design shows only the desktop header, so design the mobile menu in the same style.
</links_and_actions>

<media>
- **Homepage hero:** `hero-stones.mp4` plays muted, looping, inline and without controls, with `hero-stones-candles.jpg` as the poster. Treat `lavender.mp4` the same way in its section. When `prefers-reduced-motion: reduce` is set, show the poster image only and don't autoplay. Give each video an accessible label or hide it from screen readers if it's decorative, and add a visible pause control to the hero video to meet WCAG 2.2.2.
- Optimize every image with Astro's image pipeline (responsive `srcset`, modern formats, correct width and height, lazy-loading below the fold).
- Keep all alt text from the design.
- **Use the logo file only.** Never recreate it in CSS or SVG.
- Self-host the two Google Fonts (Libre Bodoni and Figtree) with `font-display: swap`, so pages don't depend on Google at runtime.
</media>

<quality_bar>
- **Fidelity:** at 1360px wide, each designed page should match its design file section for section, with the same copy, order, colors, type and spacing.
- **Responsive:** check widths of 390, 768, 1024 and 1440px. Nothing may overflow sideways, multi-column grids stack sensibly, and touch targets are at least 44px.
- **Accessibility (WCAG 2.2 AA):** semantic landmarks, one `<h1>` per page, a logical heading order, a skip link, visible focus styles, 4.5:1 text contrast and real `<a>` and `<button>` elements. If a color from the design fails contrast, pick the closest shade that passes and tell me which one you changed.
- **Health-site privacy:** add **no analytics, tracking pixels, chat widgets or third-party scripts.** Visitors to a mental health site shouldn't be tracked without the owner's explicit decision. No forms on this site collect health information; intake stays in the Google Form for now.
- **Safety:** keep the crisis notice in every footer exactly as designed ("We don't provide emergency care through this site… call or text 988… or call 911 in an emergency").
- **SEO basics:** a unique `<title>` and meta description per page (taken from the design copy), Open Graph tags, a sitemap, a canonical domain of `https://sozowellness.institute` and `LocalBusiness`/`MedicalBusiness` JSON-LD with the address, phone and hours from the footer (Monday to Friday, 9 am to 8 pm).
- **Pre-launch lock:** the site must **not be indexed yet**. Add `noindex` to every page and a disallow-all `robots.txt`, both controlled by one `PRE_LAUNCH=true` setting, so going live means changing one flag.
- **Performance:** aim for Lighthouse 90+ on Performance, Accessibility, Best Practices and SEO on mobile.
</quality_bar>

<hosting>
The owner wants a **preview link only for now**; the live domain stays where it is until they decide to switch. The repo is private, so set the project up for **Netlify** with a `netlify.toml` for build settings and security headers. Then write `docs/DEPLOY.md` with plain-English, click-by-click steps for a non-technical owner: create a free Netlify account, import this GitHub repo and get the preview link. Add a later section on pointing `sozowellness.institute` at the new site, plus a list of 301 redirects from old-site URLs to new ones (at least the five topic pages and `/client-login`) for when they go live.

Don't create accounts, buy anything, change DNS or touch the live site.
</hosting>

<how_to_work>
1. **Explore first.** Read `design-source/README.md` and every design file, scripts included, before writing code.
2. **Plan and stop.** Reply with a short plan: site structure, the shared components you'll extract, design tokens (colors and type scale with hex values), the data files, anything ambiguous in the design and the assumptions you'll make. **Wait for my approval before building.**
3. **Build in small steps and commit after each one** with clear messages: scaffold and tokens → header and footer → homepage → Relationship Lab hub and the six Lab pages → Reset Suites hub and the four suite pages → topic pages → 404, SEO and hosting files.
4. **Check your work visually.** Use Playwright to screenshot each page at 1360px and 390px and compare it against its design file. Fix differences in copy, order, spacing and color before moving on. Then run `astro build`, a link checker over the built site (no broken internal links or anchors) and an automated accessibility check (axe), and fix what they find.
5. **Create `CLAUDE.md`** at the repo root for future sessions. Cover the stack, the commands, where each kind of content lives, the "copy is owner-approved, don't rewrite it" rule, the no-tracking rule, the `PRE_LAUNCH` flag and the `bookingUrl` setting.
6. Work on a branch named `build-site` and open a pull request into `main` when you're done. Don't push straight to `main`.
</how_to_work>

<final_report>
When you've finished, give me a short, plain-English summary:
- what was built and how to preview it (local command plus the Netlify steps in `docs/DEPLOY.md`)
- every `[CONTENT NEEDED]` placeholder and anything you couldn't match exactly to the design
- any colors you adjusted for contrast
- the small changes I'll most likely want to make later and which file to ask about for each (adding a team member, turning on online booking, moving a program off "Coming soon", going live)
</final_report>
