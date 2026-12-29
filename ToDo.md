# To do: after launch

Updated 28 December 2026, 11:55 pm Pacific. **The new site is live** at <https://www.sozowellness.institute>. All 780 launch checks pass there, including the bare domain.

**Jac** (John) does the Cloudflare, Squarespace, Google and GitHub steps. **Virginia** approves. **Claude** checks each step and does the code. Background is in [docs/DEPLOY.md](docs/DEPLOY.md). Delete this file when everything is done.

## 1. This week

- [ ] **HSTS** (Jac, the day after launch, if HTTPS has worked everywhere). **SSL/TLS → Edge Certificates → HSTS**: max-age **1 month**, include subdomains, **no preload**. Raise it to 12 months in February.
- [ ] **Unpublish the GitHub Pages preview** (Jac, 1 min). Repository **Settings → Pages → ⋯ → Unpublish site**. Check: <https://crbtt.github.io/Sozo/> shows a 404.
- [ ] **Domain auto-renew** (Anna, 2 min). In Squarespace, **Billing → Subscriptions → Domains**: auto-renew on, card current.
- [ ] **Export the old site** (Anna, 15 min): form submissions, posts and images worth keeping.

- [ ] **Set Virginia up to make updates** (Jac, 10 min). Merge the pull request "Let Virginia update the site", invite Virginia's own GitHub account as a collaborator on this repository only, and do one small practice change together.

## 2. By mid-February

- [ ] **One week after launch** (Jac, 20 min). In Search Console, **Indexing → Pages**: "Page with redirect" is expected; send any "Not found (404)" to Claude. In Cloudflare, **DNS → Settings**: enable DNSSEC, then add the DS record it shows in Squarespace's DNSSEC settings.
- [ ] **Cancel the Squarespace website plan** (Anna), any time from 12 January to 12 February 2027, after the export. **It renews on 19 February 2027 for $192.** Billing → Subscriptions → **Website** → Cancel subscription. Keep the **domain** (paid to 4 February 2032) and **Acuity Scheduling** (paid to 20 December 2027). Don't delete the Squarespace site or account: both subscriptions are managed from it.

## 3. Virginia, no deadline

- [ ] Privacy policy text. Claude builds the page.
- [ ] Keep the Gmail contact address, or move to one on the domain (this needs a mail provider first).
- [ ] Keep Google Forms for intake, or name a replacement.
- [ ] Tell Claude when a signature program starts, so its "Coming soon" label comes off.
- [ ] Decide whether Anna Edwards keeps Search Console access. The old site's connection used Anna's Google account. If not, remove that access and delete the `google-site-verification=Q1fc8vpK…` TXT record in Cloudflare.

## If something goes wrong

**To put the old site back**, if ever needed (works within minutes, while the Squarespace website plan is active):

1. In **Workers & Pages → sozo → Domains**, remove `www.sozowellness.institute`. In **DNS → Records**, add CNAME `www` → `ext-sq.squarespace.com`, DNS only.
2. In **DNS → Records**, delete the `AAAA @` record and add four `A @` records, DNS only: `198.185.159.144`, `198.185.159.145`, `198.49.23.144`, `198.49.23.145`.

## Done

- [x] Acuity: Squarespace's help pages say booking keeps working after the website plan is cancelled (checked 29 December).
- [x] The right people have access to Search Console and Cloudflare (28 December).
- [x] The public workers.dev copy is off and the GitHub Pages workflow is deleted (28 December).
- [x] Launched 28 December 2026: `www` serves the new site, the bare domain redirects to it, HTTPS is always on, and Cloudflare adds no scripts.
- [x] Site checked by hand by Jac and Virginia (28 December).
- [x] Sitemap submitted in Search Console and indexing requested for the homepage (28 December).
- [x] Virginia approved the site and the 35 old-address redirects as they are, and the launch for tonight (28 December).
- [x] Good Faith Estimate: Virginia's advisor says no notice is needed (28 December).
- [x] All six signature programs show "Coming soon" (28 December).
- [x] Nameservers switched to `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`; public DNS confirms it. The previous ones were `ns-cloud-b1` to `ns-cloud-b4.googledomains.com`.
- [x] `PRE_LAUNCH` set to `false` and redeployed; 777 of 777 launch checks pass on the workers.dev copy.
- [x] The practice's Google account is a verified Search Console owner, and its TXT record is live in Cloudflare.
- [x] Cloudflare account, repository connection and DNS import set up. DNSSEC was off at Squarespace.
- [x] Squarespace billing checked: website plan, domain and Acuity are three separate subscriptions.
