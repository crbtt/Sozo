# To do before and after launch

Current as of 23 December 2026. The site itself is built: every check passes on `main`, and each push to `main` updates the preview at <https://crbtt.github.io/Sozo/>. What's left is sign-off, accounts and DNS. Full steps for sections 2–4 are in [docs/DEPLOY.md](docs/DEPLOY.md).

Tick items off here as you go, and delete this file after launch.

## 1. Virginia's sign-off

- [ ] **Old-address redirects.** Every page on the old Squarespace site sends visitors to a new page. The list is in `src/data/redirects.json` (35 addresses, each with the old page's title). Virginia confirms each destination. Note: the old site's grounding and energy addresses are swapped (each shows the other suite), so the redirects swap them back on purpose.
- [ ] **Copy kept as written from the old site:**
  - [ ] "disregulated" on the depression page
  - [ ] "Sozo" and "both/either" on the trauma page
  - [ ] The trauma page says clients "often experience a reduction in anxiety…", an outcome claim worth a second look.
- [ ] **Full read-through of the preview** by Virginia, including the two new bios (Kelly Penz and Jaclyn Deem) and the Acuity booking links on each Reset Suite page.

## 2. Cloudflare setup (before launch day)

- [ ] Create a Cloudflare account owned by the practice (Virginia's login and the practice's email), and invite Jac as a member.
- [ ] **Workers & Pages → Create → Import a repository:** connect this repository, branch `main`, with the build settings in DEPLOY.md (`SITE_URL=https://www.sozowellness.institute`, `SITE_BASE=/`, `PRE_LAUNCH=true`, `NODE_VERSION=22`).
- [ ] Keep these **off**: Web Analytics, Email Address Obfuscation (Scrape Shield), Rocket Loader (Speed). They add scripts to every page.
- [ ] Check the `*.workers.dev` copy:

  ```bash
  npm run build && npm run check:site -- https://<name>.<account>.workers.dev
  ```

- [ ] Add `sozowellness.institute` to Cloudflare (free plan). Check that these TXT records came across: `google-site-verification`, `v=spf1 -all`, `_dmarc` and `_domainkey`. **Don't change the nameservers yet.**

## 3. Launch day

- [ ] Worker → **Settings → Domains & Routes:** add custom domain `www.sozowellness.institute`.
- [ ] Bare domain: delete Squarespace's four `A @` records and the `HTTPS @` record. Then add a proxied `AAAA @ 100::` record and a **Redirect Rule**: `sozowellness.institute/*` → `https://www.sozowellness.institute/${path}`, status 301, keep the query string.
- [ ] **Squarespace → Domains → sozowellness.institute → DNS → Nameservers:** switch to Cloudflare's two nameservers. The domain stays registered at Squarespace.
- [ ] In the Worker's build settings, set `PRE_LAUNCH` to `false`, then redeploy.
- [ ] Run the launch check:

  ```bash
  PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute
  ```

- [ ] By hand: the mobile menu and the homepage videos work, and a Book button opens Acuity.
- [ ] **SSL/TLS:** set the mode to **Full (strict)** and turn on **Always Use HTTPS**. Once everything works, turn on **HSTS** (12 months, include subdomains, no preload).
- [ ] **Google Search Console:** submit `https://www.sozowellness.institute/sitemap.xml`.

## 4. After launch

- [ ] Cancel the **Squarespace website** plan. Keep the **domain** registration on auto-renew.
- [ ] Turn off GitHub Pages (**Settings → Pages**) and delete `.github/workflows/deploy.yml`.
- [ ] Optional: set `"workers_dev": false` in `wrangler.jsonc` so the `*.workers.dev` copy goes away.
- [ ] Delete this file.
