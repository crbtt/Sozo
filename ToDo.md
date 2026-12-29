# To do before and after launch

Current as of 29 December 2026. **The site has not launched yet**: `www.sozowellness.institute` is still served by Squarespace and its nameservers are still Google's. Everything on the Cloudflare side is ready. The Worker serves the current `main` at <https://sozo.virginiacorbett-sozo.workers.dev> (all 777 pre-launch checks passed again on 29 December), and `sozowellness.institute` is added to Cloudflare, waiting for the nameserver switch. Full background is in [docs/DEPLOY.md](docs/DEPLOY.md).

Tick items off here as you go, and delete this file after launch.

## 1. Decide before launch (Virginia)

These change what the site says, so they come before the switch.

- [ ] **Signature programs.** All six are set to `comingSoon: false` in `src/data/programs.json`, so the site shows every one as running, with no "Coming soon" label. Virginia says which are running; the rest get `comingSoon: true`. If there's no answer, set all six to `true` before launch.
- [ ] **Good Faith Estimate.** Virginia checks with her advisor whether the site needs a Good Faith Estimate notice (it lists self-pay rates). If it does, it goes on the site before launch, or launch waits. This needs the advisor's answer, not a guess.
- [ ] **Launch date.** Tuesday 22 December has passed. Pick a weekday morning when Jac and Virginia are both free from 7:00 to 9:00.
- [ ] **Full read-through of the preview**, including the team bios, the acupuncture pricing, the Acuity booking links and the wording fixes made on 21 December ("dysregulated" on the depression page, and the trauma page's wording).
- [ ] **Old-address redirects.** The list is in `src/data/redirects.json` (35 addresses, each with the old page's title). Virginia confirms each destination. The old site's grounding and energy addresses are swapped (each shows the other suite), so the redirects swap them back on purpose.

Can follow after launch, if Virginia (and the advisor, where it applies) agrees:

- [ ] Privacy policy page (Virginia sends the text).
- [ ] Keep the Gmail contact address, or move to an address on the domain.
- [ ] Keep Google Forms for intake, or name a replacement.

## 2. Before launch day (Jac)

- [x] Cloudflare account owned by the practice (Virginia's), with Jac invited as a member.
- [x] Repository connected in **Workers & Pages** (project `sozo`, branch `main`) with `PRE_LAUNCH=true`.
- [x] The `*.workers.dev` copy checked: 777 checks passed (24 and 29 December).
- [x] `sozowellness.institute` added (free plan), with the four TXT records (`google-site-verification`, `v=spf1 -all`, `_dmarc`, `_domainkey`) and Squarespace's records (four `A @`, `www`, `_domainconnect`) all set to **DNS only**. Squarespace's `HTTPS @` record wasn't imported, so there's nothing to delete for it.
- [x] DNSSEC is off at Squarespace, so the nameservers can change at any time.
- [ ] **Google Search Console.** Find out whose Google account owns the `sozowellness.institute` property, and make sure an account the practice controls is an owner.
- [ ] **Squarespace billing.** Note when the website plan renews, turn on domain auto-renew with a working card, and export anything worth keeping from the old site.
- [ ] Optional, the evening before: do step 3.1 (nameservers) early. Visitors keep seeing the Squarespace site because its records are DNS only, and the domain is Active by morning.

## 3. Launch day

In this order, starting around 7:00. Until step 3.4 the old Squarespace site stays live, so nothing is broken if you stop partway.

1. [ ] **Switch the nameservers.** In **Squarespace → Domains → sozowellness.institute → DNS → Nameservers**, use custom nameservers:
   - add `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`
   - remove `ns-cloud-b1.googledomains.com`, `ns-cloud-b2.googledomains.com`, `ns-cloud-b3.googledomains.com` and `ns-cloud-b4.googledomains.com`

   Wait until Cloudflare shows the domain as **Active** (usually minutes, sometimes a few hours; Cloudflare emails when it is).

2. [ ] **Keep the extras off.** For the domain, check that Email Address Obfuscation (Scrape Shield), Rocket Loader (Speed), Web Analytics and Bot Fight Mode are off. Some of these only show once the domain is Active.
3. [ ] **Open the site to search engines.** In **Workers & Pages → sozo → Settings → Build → Variables**, set `PRE_LAUNCH` to `false`, then redeploy (**Deployments → Retry deployment**). The workers.dev copy still sends `X-Robots-Tag: noindex`, so doing this before the switch-over is safe, and the real address is indexable from its first minute. Check it:

   ```bash
   PRE_LAUNCH=false npm run build && npm run check:site -- https://sozo.virginiacorbett-sozo.workers.dev --launched
   ```

4. [ ] **Point www at the new site (the switch-over).** In **DNS → Records**, delete the `www` CNAME (`ext-sq.squarespace.com`). Then in **Workers & Pages → sozo → Settings → Domains & Routes**, add the custom domain `www.sozowellness.institute`. Cloudflare creates its record and certificate. To undo: remove the custom domain and put the `www` CNAME back (DNS only).
5. [ ] **Bare domain → www.** In **DNS → Records**, delete the four `A @` records (198.185.159.x and 198.49.23.x) and the `_domainconnect` CNAME, then add type `AAAA`, name `@`, IPv6 address `100::`, **Proxied**. In **Rules → Redirect Rules**, create a rule (the "Redirect from root to WWW" template does this): `sozowellness.institute/*` goes to `https://www.sozowellness.institute/${1}`, status **301**, keeping the query string. To undo: delete the `AAAA` record and restore the four `A` records.
6. [ ] **HTTPS.** In **SSL/TLS**, set the mode to **Full (strict)** and turn on **Always Use HTTPS**. No HSTS yet (see section 4).
7. [ ] **Run the launch check:**

   ```bash
   PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute
   ```

   Then by hand, on a phone and a laptop: the menu opens, the homepage videos play, a Book button opens Acuity, and the client portal link works.

8. [ ] **Google Search Console:** submit `https://www.sozowellness.institute/sitemap.xml`.
9. [ ] Virginia looks over the live site and approves it.

**Full rollback**, if needed: in Squarespace, put the four `ns-cloud-b*.googledomains.com` nameservers back. That restores the old site, but can take minutes to a few hours to reach everyone. Every rollback depends on the Squarespace website plan, so keep it until the new site has run cleanly for two weeks.

## 4. After launch

- [ ] The day after launch, once everything works over HTTPS: turn on **HSTS** with a short max-age first (1 month, include subdomains, no preload). Raise it to 12 months after a few weeks.
- [ ] Turn off GitHub Pages (**Settings → Pages**) and delete `.github/workflows/deploy.yml`.
- [ ] Set `"workers_dev": false` in `wrangler.jsonc` so the `*.workers.dev` copy goes away.
- [ ] After a week, check Search Console for crawl errors and 404s, and turn on DNSSEC in Cloudflare (then add its DS record in Squarespace).
- [ ] After two clean weeks, and after the export: cancel the **Squarespace website** plan. Keep the **domain** registration on auto-renew.
- [ ] Delete this file.
