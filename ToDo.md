# To do before and after launch

Current as of 24 December 2026. The site is built and every check passes on `main`. Cloudflare is set up: the Worker serves the current site at <https://sozo.virginiacorbett-sozo.workers.dev> (all 777 pre-launch checks passed on 24 December), and `sozowellness.institute` has been added to Cloudflare and is waiting for the nameserver switch. Full background is in [docs/DEPLOY.md](docs/DEPLOY.md).

Tick items off here as you go, and delete this file after launch.

## 1. Virginia's sign-off

- [ ] **Old-address redirects.** Every page on the old Squarespace site sends visitors to a new page. The list is in `src/data/redirects.json` (35 addresses, each with the old page's title). Virginia confirms each destination. Note: the old site's grounding and energy addresses are swapped (each shows the other suite), so the redirects swap them back on purpose.
- [ ] **Copy kept as written from the old site:**
  - [ ] "disregulated" on the depression page
  - [ ] "Sozo" and "both/either" on the trauma page
  - [ ] The trauma page says clients "often experience a reduction in anxiety…", an outcome claim worth a second look.
- [ ] **Full read-through of the preview** by Virginia, including the team bios, the acupuncture pricing and the Acuity booking links on each Reset Suite page.

## 2. Cloudflare setup

- [x] Cloudflare account owned by the practice (Virginia's), with Jac invited as a member.
- [x] Repository connected in **Workers & Pages** (project `sozo`, branch `main`) with the build settings in DEPLOY.md, including `PRE_LAUNCH=true`.
- [x] The `*.workers.dev` copy checked: `npm run check:site -- https://sozo.virginiacorbett-sozo.workers.dev` (777 checks passed).
- [x] `sozowellness.institute` added (free plan). The DNS import has the four TXT records (`google-site-verification`, `v=spf1 -all`, `_dmarc`, `_domainkey`) and Squarespace's records (four `A @`, `www`, `_domainconnect`), all set to **DNS only** so the old site keeps working unchanged until launch. Squarespace's `HTTPS @` record wasn't imported, so there's nothing to delete for it.
- [ ] Keep **Email Address Obfuscation** (Scrape Shield), **Rocket Loader** (Speed) and **Web Analytics** off for the domain. Some of these switches only show once the domain is active: do this in step 3.2.

## 3. Launch day

In this order. Until step 3.3 the old Squarespace site stays live, so nothing is broken if you stop partway.

1. [ ] **Switch the nameservers.** In **Squarespace → Domains → sozowellness.institute → DNS → Nameservers**, use custom nameservers:
   - add `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`
   - remove `ns-cloud-b1.googledomains.com`, `ns-cloud-b2.googledomains.com`, `ns-cloud-b3.googledomains.com` and `ns-cloud-b4.googledomains.com`

   The domain stays registered at Squarespace. Wait until Cloudflare shows the domain as **Active** (usually minutes, sometimes a few hours; Cloudflare emails when it is). The old site keeps working meanwhile, because its records are DNS only.

2. [ ] **Keep the extras off.** For the domain, check that Email Address Obfuscation, Rocket Loader and Web Analytics are off.
3. [ ] **Point www at the new site.** In **DNS → Records**, delete the `www` CNAME (`ext-sq.squarespace.com`). Then in **Workers & Pages → sozo → Settings → Domains & Routes**, add the custom domain `www.sozowellness.institute`. Cloudflare creates its record and certificate.
4. [ ] **Bare domain → www.** In **DNS → Records**, delete the four `A @` records (198.185.159.x and 198.49.23.x) and the `_domainconnect` CNAME, then add a record: type `AAAA`, name `@`, IPv6 address `100::`, **Proxied**. In **Rules → Redirect Rules**, create a rule (the "Redirect from root to WWW" template does this): requests for `sozowellness.institute/*` go to `https://www.sozowellness.institute/${1}`, status **301**, keeping the query string.
5. [ ] **Open the site to search engines.** In **Workers & Pages → sozo → Settings → Build → Variables**, set `PRE_LAUNCH` to `false`, then redeploy (**Deployments → Retry deployment**, or push any commit to `main`).
6. [ ] **Run the launch check:**

   ```bash
   PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute
   ```

   Then by hand, on a phone and a laptop: the menu opens, the homepage videos play, and a Book button opens Acuity.

7. [ ] **HTTPS.** In **SSL/TLS**, set the mode to **Full (strict)** and turn on **Always Use HTTPS**. Once everything works over HTTPS, turn on **HSTS** (12 months, include subdomains, no preload).
8. [ ] **Google Search Console:** submit `https://www.sozowellness.institute/sitemap.xml`.

## 4. After launch

- [ ] Cancel the **Squarespace website** plan. Keep the **domain** registration on auto-renew.
- [ ] Turn off GitHub Pages (**Settings → Pages**) and delete `.github/workflows/deploy.yml`.
- [ ] Optional: set `"workers_dev": false` in `wrangler.jsonc` so the `*.workers.dev` copy goes away.
- [ ] Delete this file.
