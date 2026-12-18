# Plan: launch the soZo website on GitHub Pages

## Where things stand

- The repo has the **approved designs and assets only** (`design-source/`). No site code has been built yet.
- `docs/claude-code-prompt.md` (the build prompt) targets **Astro → static output**, which is a good fit for GitHub Pages. But its `<hosting>` section asks for **Netlify** (`netlify.toml`, Netlify headers, Netlify 301 redirects). Those parts have to change.
- The repo `crbtt/Sozo` is **private** and owned by a personal account. This is the main blocker (see step 0).

## Step 0: decisions for the owner (before any build)

1. **Private repo vs. GitHub Pages.** GitHub Pages on a private repo requires a paid plan (GitHub Pro, about $4/month, for a personal account). Choose one:
   - **A. Upgrade to GitHub Pro** and keep the repo private. *(Recommended: keeps the design files and working history private.)*
   - **B. Make the repo public.** Free, but everything in the repo, including `design-source/` and the commit history, becomes public.
   - Either way, **the website itself is public** to anyone who has the link. GitHub Pages has no password protection on personal plans. The `PRE_LAUNCH` noindex setting stops search engines but not people with the link.
2. **Preview URL.** Until the domain moves, the site will live at `https://crbtt.github.io/Sozo/`, which is a sub-path. The build must support that (step 1.2).
3. **Redirects and headers at go-live.** GitHub Pages can't send real 301 redirects or custom security headers. See step 4 for options; the owner picks one before go-live, not now.

## Step 1: update the build prompt so the site is built Pages-ready

Edit `docs/claude-code-prompt.md` before handing it to Claude Code. Replace the `<hosting>` section and tweak a few other lines:

1. **Hosting target.** Replace "set the project up for Netlify with a `netlify.toml`" with: *deploy to GitHub Pages using GitHub Actions* (see step 2). Remove every reference to `netlify.toml`.
2. **Base path.** In `astro.config.mjs`, set `site` and `base` from environment variables:
   - preview: `site: 'https://crbtt.github.io'`, `base: '/Sozo'`
   - live: `site: 'https://sozowellness.institute'`, `base: '/'`
   - Every internal link, image, video, font and favicon URL must go through the base path, using Astro image imports or a small `url()` helper built on `import.meta.env.BASE_URL`. **Never hard-code `href="/…"`**, or the links break on the preview.
   - The canonical URL, the sitemap and Open Graph URLs still point at `https://sozowellness.institute` (as the prompt already says). Keep that as its own setting, separate from `site`.
3. **Trailing slashes.** Set `trailingSlash: 'always'` and `build.format: 'directory'`, so `/reset-suites/` becomes `reset-suites/index.html`. That matches how GitHub Pages serves folders. URLs are case-sensitive on Pages, so keep them all lowercase.
4. **404.** Astro's `src/pages/404.astro` outputs `404.html`, which GitHub Pages serves automatically. Its links must use the base path too.
5. **Security headers.** Pages can't set HTTP headers. Ask instead for:
   - a `<meta http-equiv="Content-Security-Policy">` tag (self-hosted fonts and no third-party scripts make a strict policy easy)
   - a `<meta name="referrer" content="strict-origin-when-cross-origin">` tag
   - a note in `docs/DEPLOY.md` that frame-blocking and HSTS-style headers need a CDN in front (step 4)
6. **Old-site redirects.** Replace "list of 301 redirects in Netlify" with a `src/data/redirects.json` file (old path → new path). The build generates a small stub page for each old path, with an instant `<meta http-equiv="refresh">`, a `rel="canonical"` link to the new URL and a visible fallback link. The stubs are switched off while `PRE_LAUNCH=true`.
7. **DEPLOY.md.** Ask for plain-English, click-by-click GitHub Pages steps (step 2 and step 4) instead of Netlify steps.
8. **Checks.** Run the link checker against the built `dist/` **with the `/Sozo/` base applied**, so base-path mistakes get caught before deploy.

## Step 2: the deploy pipeline (Claude Code builds this)

1. Add `.github/workflows/deploy.yml`:
   - trigger: push to `main`, plus manual `workflow_dispatch`
   - job 1: check out the code, then build with the official `withastro/action` (it installs Node, runs `astro build` and uploads `dist/` as a Pages artifact)
   - job 2: deploy with `actions/deploy-pages`
   - permissions: `contents: read`, `pages: write`, `id-token: write`; concurrency group `pages`
   - env: `PRE_LAUNCH=true`, `SITE_BASE=/Sozo` (the owner changes these at go-live)
2. **No `.nojekyll` or `gh-pages` branch needed.** The Actions artifact deploy serves `dist/` as-is, so Astro's `_astro/` folder works.
3. Pin the Node version (`.nvmrc` or `engines` in `package.json`) so local and CI builds match.
4. Optional: a second workflow that runs build, link check and axe on pull requests, without deploying.

## Step 3: turn on Pages (the owner, about 2 minutes, one time)

After the workflow is merged to `main`:

1. Do step 0.1 (upgrade to Pro, or make the repo public).
2. In the repo, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Open **Actions → Deploy to GitHub Pages → Run workflow** (or push to `main`).
4. When it goes green, open `https://crbtt.github.io/Sozo/`. That's the preview link.
5. Check it: every page loads, images and videos play, the header anchors work from inner pages, the 404 page shows on a bad URL, and the page source has `noindex`.

## Step 4: going live on `sozowellness.institute` (later, when the owner decides)

1. **Verify the domain** in GitHub (**account Settings → Pages → Add a verified domain**, a TXT record at the DNS host). This prevents domain takeover.
2. In the workflow, set `SITE_BASE=/` and `PRE_LAUNCH=false`. Push. The redirect stubs and indexing switch on.
3. In **repo Settings → Pages → Custom domain**, enter `sozowellness.institute`. Then tick **Enforce HTTPS** once the certificate is issued (it can take up to an hour).
4. At the DNS host:
   - apex `sozowellness.institute`: A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (plus the matching AAAA records)
   - `www`: CNAME to `crbtt.github.io`
5. **Redirects and headers.** Pick one:
   - **A. Meta-refresh stubs only** (built in step 1.6). Free and simple. Search engines generally treat an instant meta refresh like a permanent redirect, but it isn't a true 301.
   - **B. Put Cloudflare (free plan) in front** of GitHub Pages. You get real 301 Redirect Rules for the old URLs and real security headers. It needs one more account and a nameserver change.
6. After the switch: submit the sitemap in Google Search Console, then test the old URLs (`/anxiety`, `/depression-therapy`, `/trauma-therapy`, `/grief-therapy`, `/adhd-treatment`, `/client-login`).

> Note on `/client-login`: the design links to `https://sozowellness.institute/client-login`, which is on the **current** site. Once the domain moves to GitHub Pages, that page no longer exists. Before go-live, get the client portal's real URL from its provider, then point both the header link and the `/client-login` redirect at it.

## Limits to know about

- Pages site size up to 1 GB and about 100 GB of traffic a month. The current assets are about 6 MB, so this is well within the limits.
- Single files must be under 100 MB. The two hero videos are about 2 MB each.
- No server-side code and no forms. That's fine: intake stays in the Google Form.
- No password-protected previews (see step 0.1).

## Order of work

1. The owner decides step 0.1.
2. ~~Update `docs/claude-code-prompt.md` as in step 1.~~ Done.
3. Run the build with Claude Code. The deploy workflow (step 2) is part of its final "SEO and hosting" commit.
4. The owner does step 3 and gets the preview link.
5. Later: go live (step 4).
