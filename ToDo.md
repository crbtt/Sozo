# To do: after launch

Updated 28 December 2026, 11:45 pm Pacific. **The new site is live** at <https://www.sozowellness.institute>. All 780 launch checks pass there, including the bare domain.

**Jac** (John) does the Cloudflare, Squarespace, Google and GitHub steps. **Virginia** approves. **Claude** checks each step and does the code. Background is in [docs/DEPLOY.md](docs/DEPLOY.md). Delete this file when everything is done.

## 1. Tonight

- [ ] **Check by hand** (Jac and Virginia, 10 min), on a phone and a laptop: the menu opens, the homepage videos play, a Book button opens Acuity, the client portal and intake form open, and the phone number dials. Virginia approves.
- [ ] **Tell Google** (Jac, 5 min). In [Search Console](https://search.google.com/search-console), property `sozowellness.institute`: **Sitemaps** → submit `https://www.sozowellness.institute/sitemap.xml`. Then **URL inspection** → `https://www.sozowellness.institute/` → **Request indexing**.

**To put the old site back**, if ever needed (works within minutes, while the Squarespace website plan is active):

1. In **Workers & Pages → sozo → Domains**, remove `www.sozowellness.institute`. In **DNS → Records**, add CNAME `www` → `ext-sq.squarespace.com`, DNS only.
2. In **DNS → Records**, delete the `AAAA @` record and add four `A @` records, DNS only: `198.185.159.144`, `198.185.159.145`, `198.49.23.144`, `198.49.23.145`.

## 2. This week

- [ ] **HSTS** (Jac, the day after launch, if HTTPS has worked everywhere). **SSL/TLS → Edge Certificates → HSTS**: max-age **1 month**, include subdomains, **no preload**. Raise it to 12 months in February.
- [ ] **Retire the preview copies** (Jac, 5 min, once the hand check is done). Merge the pull request "Retire the preview copies", then turn off GitHub Pages in the repository's **Settings → Pages**.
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

- [x] Launched 28 December 2026: `www` serves the new site, the bare domain redirects to it, HTTPS is always on, and Cloudflare adds no scripts.
- [x] Virginia approved the site and the 35 old-address redirects as they are, and the launch for tonight (28 December).
- [x] Good Faith Estimate: Virginia's advisor says no notice is needed (28 December).
- [x] All six signature programs show "Coming soon" (28 December).
- [x] Nameservers switched to `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`; public DNS confirms it. The previous ones were `ns-cloud-b1` to `ns-cloud-b4.googledomains.com`.
- [x] `PRE_LAUNCH` set to `false` and redeployed; 777 of 777 launch checks pass on the workers.dev copy.
- [x] The practice's Google account is a verified Search Console owner, and its TXT record is live in Cloudflare.
- [x] Cloudflare account, repository connection and DNS import set up. DNSSEC was off at Squarespace.
- [x] Squarespace billing checked: website plan, domain and Acuity are three separate subscriptions.
