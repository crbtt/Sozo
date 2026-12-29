# Deploying the soZo website

The site builds into plain static files (HTML, CSS, images, two small scripts). Any static host can serve them. GitHub Pages is only a **temporary preview** for the team. The live site will run on **Cloudflare** (Workers with static assets, free plan) at **<https://www.sozowellness.institute>**.

## 1. Turning on the preview (GitHub Pages)

The workflow `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages every time `main` changes. It needs a one-time setup by the repository owner:

1. **Plan or visibility.** GitHub Pages works on a private repository only with a paid GitHub plan (GitHub Pro for a personal account). Otherwise the repository has to be public.
2. In the repository on GitHub, open **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab, choose **Deploy preview to GitHub Pages**, and click **Run workflow** (or merge anything into `main`).
4. When it finishes (about two minutes), open **<https://crbtt.github.io/Sozo/>**.

Things to know:

- **The preview is public.** Anyone with the link can open it, even if the repository is private. It is hidden from search engines (every page says `noindex`, because `PRE_LAUNCH=true`), but it isn't secret. Search engines can't read `robots.txt` at `/Sozo/`, so `noindex` is what keeps the preview out of search results.
- **Only `main` deploys.** To let another branch deploy too: **Settings → Environments → github-pages → Deployment branches and tags**, add the branch name, then run the workflow on that branch from the Actions tab. There is only one preview, so the last deploy wins.
- **Pull requests don't deploy.** `.github/workflows/check.yml` builds each pull request and runs the tests. To look at a pull request's build before merging, open its check run on the **Actions** tab and download the `site-dist` artifact (the built site) or `playwright-report` (test results and screenshots).

## 2. The live site on Cloudflare

### What the code already does

- **Redirects.** `src/data/redirects.json` lists every page of the old Squarespace site and where it now lives. Each build turns it into `dist/_redirects` (permanent **301**s, with and without a trailing slash), using `integrations/host-files.mjs`. The build fails if a redirect points at a page or `#anchor` that doesn't exist. To change a redirect, edit the JSON, never `dist/`.
- **Security headers.** The same integration writes `dist/_headers`:

  | Header                    | Value                                                                                                                                                                                                                                    |
  | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `Content-Security-Policy` | Only the site's own files. Inline scripts are allowed by their SHA-256 hashes, worked out from the built pages, so `'unsafe-inline'` is not needed for scripts. Styles keep `'unsafe-inline'` because components set `style` attributes. |
  | `X-Content-Type-Options`  | `nosniff`                                                                                                                                                                                                                                |
  | `Referrer-Policy`         | `strict-origin-when-cross-origin`                                                                                                                                                                                                        |
  | `Permissions-Policy`      | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`                                                                                                                                                       |
  | `X-Robots-Tag`            | `noindex`, only on `*.workers.dev` addresses, so Cloudflare's own copy never competes with www in search results                                                                                                                         |

- **Hosting settings.** `wrangler.jsonc` tells Cloudflare to serve `dist/`, add trailing slashes (`/reset-suites` → `/reset-suites/`) and answer unknown addresses with `404.html` and status 404.
- **Tests.** `scripts/serve.mjs` applies `_redirects` and `_headers` the way Cloudflare does, so every test runs under the real CSP, and `tests/hosting.spec.ts` checks each redirect, each header and every page for CSP violations.

### One-time setup (before launch day)

Menu names below are as of December 2026; Cloudflare and Squarespace rename things now and then.

1. **Account.** Create a Cloudflare account owned by the practice (the owner's login and the practice's email) and invite the developer as a member, so the business never depends on one person's login.
2. **Connect the repository.** In **Workers & Pages → Create → Import a repository**, choose this GitHub repository and the `main` branch. Build settings:

   | Setting        | Value                                    |
   | -------------- | ---------------------------------------- |
   | Build command  | `npm ci && npm run build`                |
   | Deploy command | `npx wrangler deploy`                    |
   | `NODE_VERSION` | `22`                                     |
   | `SITE_URL`     | `https://www.sozowellness.institute`     |
   | `SITE_BASE`    | `/`                                      |
   | `PRE_LAUNCH`   | `true` (change to `false` on launch day) |

   Every push to `main` then deploys. The first deploy gives a `*.workers.dev` address to check the site on before launch. Check it with `npm run build && npm run check:site -- https://<name>.<account>.workers.dev`: it tests every old-site redirect, the headers, the 404 page, `noindex`, the crisis notice and that Cloudflare adds no scripts.

3. **Keep these off** (they add code to every page and would break the no-tracking rule and the CSP): **Web Analytics**, **Email Address Obfuscation** (under Scrape Shield) and **Rocket Loader** (under Speed).
4. **Add the domain.** Add `sozowellness.institute` to the Cloudflare account (free plan). Cloudflare copies the existing DNS records; check that the `google-site-verification` TXT record came across, so Google Search Console stays verified, along with the `v=spf1 -all`, `_dmarc` and `_domainkey` TXT records that stop anyone sending email as the domain. Don't change the nameservers yet.

### Launch day

Switch the nameservers first. As long as the Squarespace records are **DNS only** (grey cloud), the old site keeps working while Cloudflare activates the domain, and Cloudflare may not let a Worker take a custom domain until the domain is active.

1. In **Squarespace → Domains → sozowellness.institute → DNS → Nameservers**, switch to the two Cloudflare nameservers that Cloudflare shows (for this account: `jihoon.ns.cloudflare.com` and `venus.ns.cloudflare.com`). The domain stays registered at Squarespace. Wait until Cloudflare shows the domain as **Active**: usually minutes, sometimes a few hours.
2. Check that **Email Address Obfuscation**, **Rocket Loader** and **Web Analytics** are off for the domain.
3. In the Worker's build settings, set `PRE_LAUNCH` to `false` and redeploy.
4. Delete the `www` CNAME to Squarespace, then in the Worker's **Settings → Domains & Routes** add the custom domain `www.sozowellness.institute`.
5. **HTTPS.** In **SSL/TLS**, set the mode to **Full (strict)** and turn on **Always Use HTTPS**. Do this before the next step, so plain `http://` addresses on the bare domain reach the redirect rule.
6. Delete the bare domain's Squarespace records (four `A @` records and the `_domainconnect` CNAME; also any `HTTPS @` record, though Cloudflare's import left it out). Add a proxied DNS record for it (`AAAA @ 100::`) and a **Redirect Rule** sending every request for `sozowellness.institute/*` to `https://www.sozowellness.institute/${1}` with status 301, keeping the query string (the "Redirect from root to WWW" template).
7. Check: `PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute` (every redirect, the bare domain → www, headers, 404, robots, no added scripts); then by hand, the menu and homepage videos work.
8. **Search.** In Google Search Console, submit `https://www.sozowellness.institute/sitemap.xml`.

### After launch

- The day after, if everything works over HTTPS, turn on **HSTS**: `max-age` 1 month, include subdomains, no preload. Raise it to 12 months after a few weeks.
- Cancel the **Squarespace website** plan, but keep the **domain** registration on auto-renew.
- Turn off GitHub Pages (**Settings → Pages**) and delete or disable `.github/workflows/deploy.yml`, so the preview doesn't compete with the real site.
- Optional: set `"workers_dev": false` in `wrangler.jsonc` so the `*.workers.dev` copy goes away.
