# To do: launch night and after

Updated 28 December 2026, 11:15 pm Pacific. **Launch is in progress.** The nameservers have moved to Cloudflare. Visitors still see the old Squarespace site until step 2 below. The new site is ready at <https://sozo.virginiacorbett-sozo.workers.dev>, and all 777 launch checks pass there.

**Jac** (John) does the Cloudflare, Squarespace, Google and GitHub steps. **Virginia** approves. **Claude** checks each step and does the code. Background is in [docs/DEPLOY.md](docs/DEPLOY.md). Delete this file when everything is done.

## 1. Finish the launch

Do these in order. Don't start a step until the one before has passed its check. You can stop safely before step 2.

- [ ] **Step 1. Confirm the domain is Active, and keep the extras off** (Jac, 5 min). The Cloudflare overview for `sozowellness.institute` should say **Active**. Then check that these are off, because they add code to pages and break the no-tracking rule: **Email Address Obfuscation** (Scrape Shield), **Rocket Loader** (Speed), **Web Analytics** and **Bot Fight Mode** (Security).
- [ ] **Step 2. Switch www to the new site** (Jac, 5 min). Do both parts back to back; www is down in between.
  1. **DNS → Records**: delete the `www` CNAME (`ext-sq.squarespace.com`).
  2. **Workers & Pages → sozo → Settings → Domains & Routes → Add → Custom domain**: `www.sozowellness.institute`.
  - Check: <https://www.sozowellness.institute> shows the new site in a private window. The certificate can take a few minutes. Some people may see the old site for up to 4 hours, until their network forgets the old address.
  - Undo: remove the custom domain, then add the CNAME back (`www` → `ext-sq.squarespace.com`, DNS only).
- [ ] **Step 3. HTTPS** (Jac, 5 min). **SSL/TLS → Edge Certificates**: the certificate for `sozowellness.institute` should say Active; turn on **Always Use HTTPS**. **SSL/TLS → Overview**: set the mode to **Full (strict)**. Leave HSTS off for now.
  - Check: <http://www.sozowellness.institute> goes to `https://` with no warning.
  - Undo: turn Always Use HTTPS off.
- [ ] **Step 4. Send the bare domain to www** (Jac, 5 min).
  1. **Rules → Redirect Rules**: the rule is deployed with request URL `https://sozowellness.institute/*`, target `https://www.sozowellness.institute/${1}`, status 301, **Preserve query string** ticked. It must not match `https://www.*`, which would loop.
  2. **DNS → Records**: delete the four `A @` records and the `_domainconnect` CNAME. Leave every TXT record.
  3. Add a record: type `AAAA`, name `@`, address `100::`, **Proxied** (orange cloud).
  - Check: <http://sozowellness.institute/anxiety> ends at `https://www.sozowellness.institute/therapy/anxiety/`.
  - Undo: delete the `AAAA` record and add the four `A @` records back, DNS only: `198.185.159.144`, `198.185.159.145`, `198.49.23.144`, `198.49.23.145`.
- [ ] **Step 5. Full launch check** (Claude, 5 min).

  ```bash
  PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute
  ```

- [ ] **Step 6. Check by hand** (Jac and Virginia, 10 min), on a phone and a laptop: the menu opens, the homepage videos play, a Book button opens Acuity, the client portal and intake form open, and the phone number dials. Virginia approves.
- [ ] **Step 7. Tell Google** (Jac, 5 min). In [Search Console](https://search.google.com/search-console), property `sozowellness.institute`: **Sitemaps** → submit `https://www.sozowellness.institute/sitemap.xml`. Then **URL inspection** → `https://www.sozowellness.institute/` → **Request indexing**.

**Full rollback:** use the undo lines above, last step first. They work within minutes. Keep the Squarespace website plan until section 3, because every undo depends on it.

## 2. This week

- [ ] **HSTS** (Jac, the day after launch, if HTTPS has worked everywhere). **SSL/TLS → Edge Certificates → HSTS**: max-age **1 month**, include subdomains, **no preload**. Raise it to 12 months in February.
- [ ] **Retire the preview copies** (Jac, 5 min, once step 5 has passed). Merge the pull request "Retire the preview copies", then turn off GitHub Pages in the repository's **Settings → Pages**.
- [ ] **Search Console access** (Jac, 2 min). **Settings → Users and permissions → Add user**: Jac's Google account as **Owner**.
- [ ] **Cloudflare access** (Jac, 2 min). **Manage account → Members**: at least two people should be Super Administrators.
- [ ] **Domain auto-renew** (Jac, 2 min). In Squarespace, **Billing → Subscriptions → Domains**: auto-renew on, card current.
- [ ] **Export the old site** (Jac, 15 min): form submissions, posts and images worth keeping.

## 3. By mid-February

- [ ] **One week after launch** (Jac, 20 min). In Search Console, **Indexing → Pages**: "Page with redirect" is expected; send any "Not found (404)" to Claude. In Cloudflare, **DNS → Settings**: enable DNSSEC, then add the DS record it shows in Squarespace's DNSSEC settings.
- [ ] **Ask Squarespace about Acuity** (Jac, 15 min): do the Acuity subscription and the `sozowellnessinstitute.as.me` booking pages keep working if the website plan ends? The new site's Book buttons depend on them.
- [ ] **Cancel the Squarespace website plan** (Jac), after two clean weeks, the export and a yes about Acuity. **It renews on 19 February 2027 for $192.** Keep the **domain** (paid to 4 February 2032) and **Acuity Scheduling** (paid to 20 December 2027).

## 4. Virginia, no deadline

- [ ] Privacy policy text. Claude builds the page.
- [ ] Keep the Gmail contact address, or move to one on the domain (this needs a mail provider first).
- [ ] Keep Google Forms for intake, or name a replacement.
- [ ] Tell Claude when a signature program starts, so its "Coming soon" label comes off.
- [ ] Decide whether Anna Edwards keeps Search Console access. The old site's connection used Anna's Google account. If not, remove that access and delete the `google-site-verification=Q1fc8vpK…` TXT record in Cloudflare.

## Done

- [x] Virginia approved the site and the 35 old-address redirects as they are, and the launch for tonight (28 December).
- [x] Good Faith Estimate: Virginia's advisor says no notice is needed (28 December).
- [x] All six signature programs show "Coming soon" (28 December).
- [x] Nameservers switched to `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`; public DNS confirms it. The previous ones were `ns-cloud-b1` to `ns-cloud-b4.googledomains.com`.
- [x] `PRE_LAUNCH` set to `false` and redeployed; 777 of 777 launch checks pass on the workers.dev copy.
- [x] The practice's Google account is a verified Search Console owner, and its TXT record is live in Cloudflare.
- [x] Cloudflare account, repository connection and DNS import set up. DNSSEC was off at Squarespace.
- [x] Squarespace billing checked: website plan, domain and Acuity are three separate subscriptions.
