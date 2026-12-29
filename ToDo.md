# To do before and after launch

Current as of 29 December 2026 (evening). **The site has not launched yet**: `www.sozowellness.institute` is still served by Squarespace, and its nameservers are still Google's. Everything on the Cloudflare side is ready. The Worker serves the current `main` at <https://sozo.virginiacorbett-sozo.workers.dev> (all 777 pre-launch checks passed again on 29 December), and `sozowellness.institute` is added to Cloudflare, waiting for the nameserver switch. Full background is in [docs/DEPLOY.md](docs/DEPLOY.md).

**Deadline:** the Squarespace website plan renews on **19 February 2027** ($192 a year). Launch by about 3 February so the new site has two clean weeks before the plan is cancelled, or the practice pays for another year.

Who does what: **Virginia** owns decisions and wording; **Jac** (John) does Cloudflare, Squarespace, Google Search Console and GitHub; **Claude** (a Claude Code session) can do anything in the repository and run `npm run check:site`. Tick items off here as you go, and delete this file after launch.

## 1. Decisions before launch (Virginia)

These change what the site says, so they come before the switch.

- [ ] **Signature programs.** All six are set to `comingSoon: false` in `src/data/programs.json`, so the site shows every one as running, with no "Coming soon" label. Virginia says which are running; the rest get `comingSoon: true` (Claude makes the change). If there's no answer, set all six to `true` before launch.
- [ ] **Good Faith Estimate.** Virginia asks her advisor whether the site needs a Good Faith Estimate notice (it lists self-pay rates). If it does, Claude adds the page from her wording before launch, or launch waits. This needs the advisor's answer, not a guess.
- [ ] **Launch date.** Tuesday 22 December has passed. Pick a weekday when Jac and Virginia are both free from 7:00 to 9:00 am. Avoid the days around New Year.
- [ ] **Full read-through of the preview** (<https://sozo.virginiacorbett-sozo.workers.dev>): team bios and headshots, acupuncture pricing, the Acuity booking links on each Reset Suite page, the client portal link, and the wording fixes made on 21 December ("dysregulated" on the depression page, and the trauma page's wording).
- [ ] **Old-address redirects.** The list is in `src/data/redirects.json` (35 addresses, each with the old page's title, also in the redirect table in the launch Google Doc). Virginia confirms each destination. The old site's grounding and energy addresses are swapped (each shows the other suite), so the redirects swap them back on purpose.

Can follow after launch, if Virginia (and the advisor, where it applies) agrees:

- [ ] Privacy policy page (Virginia sends the text; Claude builds the page).
- [ ] Keep the Gmail contact address, or move to an address on the domain. (The domain has no email today, and its SPF/DMARC records block anyone sending as it; an address on the domain needs a mail provider first.)
- [ ] Keep Google Forms for intake, or name a replacement.

## 2. Google Search Console (Jac, before launch)

Search Console is where Google reports how the site shows up in search, and where the sitemap is submitted. The goal: an account the practice controls is a **verified owner** of a **Domain property** for `sozowellness.institute`, verified by DNS so it survives the move off Squarespace. Allow 30 minutes.

**Found on 29 December:** the practice's Gmail has no Search Console property. The site's existing Search Console connection was made with **Anna Edwards' Google account** (Squarespace → Settings → Third Party Tools → Connected Accounts; this is also where the Search Keywords figures in Squarespace's Analytics come from). The domain's DNS also has a Google verification record (`google-site-verification=Q1fc8vpK…`, from Squarespace's "Domain Connect to Google" preset), probably made in the same step. Leave that Squarespace connection alone: it stops by itself when the old site goes.

1. [x] **Make the practice a verified owner (doesn't need Anna).** Done 29 December: verified, with the new TXT record (`google-site-verification=tqFHc-UtU…`) in both Squarespace and Cloudflare. How it was done: sign in to <https://search.google.com/search-console> with the practice's Google account. Choose **Add property → Domain** and enter `sozowellness.institute` (no `www`, no `https://`). If someone already owns the property, adding it this way makes the practice a second verified owner of the same property, with the same data. Google shows a TXT record starting `google-site-verification=`. Add it in **both** places, so it works before and after the nameserver switch:
   - **Squarespace → Domains → sozowellness.institute → DNS → Custom records → Add record**: type TXT, host `@`, value as Google shows it.
   - **Cloudflare → sozowellness.institute → DNS → Records → Add record**: type TXT, name `@`, same value.

   Then click **Verify** in Search Console. If it fails, wait an hour and try again. Keep the old `google-site-verification=Q1fc8vpK…` record too: removing it would lock out Anna's account.

2. [ ] **Add Jac as an owner.** In the practice's property, **Settings → Users and permissions → Add user**: Jac's Google account, permission **Owner**. Only an owner sees this page.
3. [ ] **Ask Anna** (optional, 5 minutes for her). She signs in to Search Console with the Google account she used for Squarespace and checks **Settings → Users and permissions** for anyone else listed. Virginia decides whether Anna keeps access; if not, Anna removes herself, or the practice removes her and then deletes the old `Q1fc8vpK…` TXT record.
4. [ ] On launch day (step 4.9): submit the sitemap and ask Google to index the homepage.
5. [ ] A week after launch: check the reports (section 5).

## 3. Other preparation (Jac)

- [x] Cloudflare account owned by the practice (Virginia's), with Jac invited as a member.
- [ ] **Name the Cloudflare account and add a second admin** (5 min). It's called "Default account"; rename it "soZo Wellness Institute" (account menu → **Manage account → Configurations**). Check **Manage account → Members**: if the only Super Administrator is Virginia's own email, invite the practice's Gmail as a second Super Administrator so access doesn't hang on one person's email.
- [x] Repository connected in **Workers & Pages** (project `sozo`, branch `main`) with `PRE_LAUNCH=true`.
- [x] The `*.workers.dev` copy checked: 777 checks passed (24 and 29 December).
- [x] `sozowellness.institute` added (free plan), with the four TXT records (`google-site-verification`, `v=spf1 -all`, `_dmarc`, `_domainkey`) and Squarespace's records (four `A @`, `www`, `_domainconnect`) all set to **DNS only**. Squarespace's `HTTPS @` record wasn't imported, so there's nothing to delete for it. Cloudflare's overview currently says "Waiting for your registrar to propagate your new nameservers" and shows a "Proxy DNS records" warning: both are expected until launch day. Ignore the warning; the records stay DNS only until step 4.4.
- [x] DNSSEC is off at Squarespace, so the nameservers can change at any time.
- [x] **Squarespace billing checked** (29 December). Three subscriptions, all in Virginia's Squarespace account:
  - **Domain** `sozowellness.institute`: paid up, renews 4 February 2032 for $35. Keep it.
  - **Website** plan: renews 19 February 2027 for $192 a year. This is the one to cancel after launch.
  - **Acuity Scheduling** (Standard): renewed 20 December 2026, next 20 December 2027 for $324 a year. **Keep it**: the new site's Book buttons go to Acuity (`sozowellnessinstitute.as.me`). It's tied to the Squarespace site, so check it keeps working before cancelling the website plan (section 5).
- [ ] **Domain auto-renew** (2 min). In **Settings → Billing → Subscriptions → Domains**, check auto-renew is on and the card on file is current, so 2032 doesn't catch anyone out.
- [ ] **Export the old site** (15 min). Save anything worth keeping before the plan is cancelled: form submissions, blog posts, images that aren't in the new site.
- [ ] **Check Claude's changes are merged** (programs, Good Faith Estimate if needed) and the Cloudflare deploy after them is green.
- [ ] Optional, the evening before launch: do step 4.1 (nameservers) early. Visitors keep seeing the Squarespace site overnight because its records are DNS only, and the domain is Active by morning.

## 4. Launch day

Start around 7:00 am. Until step 4.4 the old Squarespace site stays live, so nothing breaks if you stop partway. Don't start a step until the one before has passed its check.

1. [ ] **Switch the nameservers** (Jac, 10 min, then wait). In **Squarespace → Domains → sozowellness.institute → DNS → Nameservers**, choose **Use custom nameservers**:
   - add `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`
   - remove `ns-cloud-b1.googledomains.com`, `ns-cloud-b2.googledomains.com`, `ns-cloud-b3.googledomains.com` and `ns-cloud-b4.googledomains.com`

   Check: Cloudflare shows the domain as **Active** (usually minutes, sometimes a few hours; Cloudflare emails when it is). If it isn't Active by 9:00, stop here and continue the next morning.

2. [ ] **Keep the extras off** (Jac, 5 min). For the domain, check that Email Address Obfuscation (Scrape Shield), Rocket Loader (Speed), Web Analytics and Bot Fight Mode are off. Some of these only show once the domain is Active. They add code to pages, which breaks the site's no-tracking rule and its security policy.
3. [ ] **Open the site to search engines** (Jac, 10 min). In **Workers & Pages → sozo → Settings → Build → Variables**, set `PRE_LAUNCH` to `false`, then redeploy (**Deployments → Retry deployment**). The workers.dev copy still sends `X-Robots-Tag: noindex`, so this is safe before the switch-over, and the real address is indexable from its first minute.

   Check (Claude): `PRE_LAUNCH=false npm run build && npm run check:site -- https://sozo.virginiacorbett-sozo.workers.dev --launched` passes. If not, set `PRE_LAUNCH` back to `true` and redeploy.

4. [ ] **Point www at the new site: the switch-over** (Jac, 10 min). In **DNS → Records**, delete the `www` CNAME (`ext-sq.squarespace.com`). Then in **Workers & Pages → sozo → Settings → Domains & Routes → Add → Custom domain**, add `www.sozowellness.institute`. Cloudflare creates its record and certificate.

   Check: in a private window, <https://www.sozowellness.institute> shows the new site. To undo: remove the custom domain and put the `www` CNAME back (DNS only); the old site is back within minutes.

5. [ ] **Bare domain → www** (Jac, 10 min). In **DNS → Records**, delete the four `A @` records (198.185.159.144, 198.185.159.145, 198.49.23.144, 198.49.23.145) and the `_domainconnect` CNAME, then add type `AAAA`, name `@`, IPv6 address `100::`, **Proxied**. In **Rules → Redirect Rules**, create a rule (the "Redirect from root to WWW" template does this): `sozowellness.institute/*` goes to `https://www.sozowellness.institute/${1}`, status **301**, keeping the query string.

   Check: <http://sozowellness.institute/anxiety> ends at `https://www.sozowellness.institute/therapy/anxiety/`. To undo: delete the `AAAA` record and restore the four `A` records.

6. [ ] **HTTPS** (Jac, 5 min). In **SSL/TLS → Overview**, set the mode to **Full (strict)**; in **SSL/TLS → Edge Certificates**, turn on **Always Use HTTPS**. No HSTS yet (section 5).

   Check: <http://www.sozowellness.institute> redirects to `https://`, with no certificate warning.

7. [ ] **Full launch check** (Claude, 15 min):

   ```bash
   PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute
   ```

   It checks all 35 old addresses, the headers, the 404 page, robots, the crisis notice on every page, and that Cloudflare adds no scripts.

8. [ ] **Check by hand** (Jac, 15 min), on a phone and a laptop: the menu opens, the homepage videos play, a Book button opens Acuity, the client portal link works, the intake form opens, and the phone number dials.
9. [ ] **Google Search Console** (Jac, 10 min). In the `sozowellness.institute` property: **Sitemaps** → enter `sitemap.xml` (the full address is `https://www.sozowellness.institute/sitemap.xml`) → **Submit**. Then **URL inspection** → paste `https://www.sozowellness.institute/` → **Request indexing**. The sitemap may show "Couldn't fetch" for a few hours before it changes to "Success".
10. [ ] **Virginia looks over the live site and approves it.**

**Full rollback**, if needed: in Squarespace, put the four `ns-cloud-b*.googledomains.com` nameservers back. That restores the old site, but can take minutes to a few hours to reach everyone. Every rollback depends on the Squarespace website plan, so keep it until the new site has run cleanly for two weeks.

## 5. After launch

- [ ] **Day after launch, HSTS** (Jac). Once everything works over HTTPS, in **SSL/TLS → Edge Certificates → HSTS**, turn it on with max-age **1 month**, include subdomains, **no preload**. Raise it to 12 months after a few weeks. (Browsers then refuse plain HTTP for that long, which is why it starts short.)
- [ ] **Retire the preview** (Claude, then Jac). Claude deletes `.github/workflows/deploy.yml` and sets `"workers_dev": false` in `wrangler.jsonc` in one pull request. After merging, Jac turns off GitHub Pages in the repository's **Settings → Pages**.
- [ ] **A week after launch, Search Console** (Jac, 20 min):
  - **Indexing → Pages**: old addresses listed as "Page with redirect" are expected. Look for "Not found (404)" and send any to Claude to add a redirect.
  - **Sitemaps**: shows Success, with about 50 pages discovered.
  - **Performance**: searches start to show within a few days.
- [ ] **A week after launch, DNSSEC** (Jac, 15 min). In Cloudflare, **DNS → Settings → Enable DNSSEC**, then add the DS record it shows in **Squarespace → Domains → sozowellness.institute → DNS → DNSSEC**.
- [ ] **Before cancelling the website plan, protect Acuity** (Jac, 15 min). Ask Squarespace support (or check Acuity's own billing page) whether the Acuity Scheduling subscription and the `sozowellnessinstitute.as.me` booking pages keep working once the website plan ends. Don't cancel until the answer is yes, or Acuity is moved to its own billing.
- [ ] **After two clean weeks, after the export, and before 19 February 2027: cancel the Squarespace website plan** (Jac). In **Settings → Billing → Subscriptions → Website**, turn off auto-renew or cancel. Keep the **domain** and **Acuity Scheduling** subscriptions.
- [ ] Delete this file.
