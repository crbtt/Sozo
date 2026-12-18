# Deploying the soZo website

The site builds into plain static files (HTML, CSS, images, two small scripts). Any static host can serve them. GitHub Pages is only a **temporary preview** for the team; the final host is decided later.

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

## 2. Moving to the final host (later)

1. **Build.** On the host (or in its build settings), use Node 22 and run:

   ```bash
   npm ci
   ```

   ```bash
   npm run build
   ```

   Publish the `dist/` folder.

2. **Settings** (environment variables at build time):

   | Variable     | Value at launch                  | What it does                                                                                                     |
   | ------------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
   | `SITE_URL`   | `https://sozowellness.institute` | The address used for canonical links, the sitemap and social previews                                            |
   | `SITE_BASE`  | `/`                              | The folder the site lives in (`/Sozo` on the preview)                                                            |
   | `PRE_LAUNCH` | `false`                          | `true` hides every page from search engines and blocks crawlers in `robots.txt`. Set `false` only on launch day. |

3. **Redirects.** `src/data/redirects.json` lists the old site's addresses (`/anxiety`, `/depression-therapy`, `/trauma-therapy`, `/grief-therapy`, `/adhd-treatment`) and where each now lives. Add each one to the host's redirect rules as a permanent (**301**) redirect, so old links and search results keep working.

4. **Error page.** Tell the host to serve `404.html` for missing pages (most static hosts do this automatically).

5. **Security headers** (set in the host's header settings):

   | Header                      | Recommended value                                                                                                                                                                                                                                                                 |
   | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `Content-Security-Policy`   | `default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests` |
   | `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (once HTTPS works on every subdomain)                                                                                                                                                                                                       |
   | `X-Content-Type-Options`    | `nosniff`                                                                                                                                                                                                                                                                         |
   | `Referrer-Policy`           | `strict-origin-when-cross-origin`                                                                                                                                                                                                                                                 |
   | `Permissions-Policy`        | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`                                                                                                                                                                                                |

   Everything the site loads comes from its own domain, so the policy allows only `'self'`. Astro puts the menu and video scripts inline in each page, and some components set `style` attributes, so `'unsafe-inline'` is needed for scripts and styles. A host that can add hashes can replace `'unsafe-inline'` in `script-src` with the scripts' SHA-256 hashes. Test the site after adding the headers: the menu, the homepage videos and the pause buttons should all still work.

6. **Domain.** Point `sozowellness.institute` (and `www`) at the new host, following the host's DNS instructions, and turn on HTTPS.

7. **Search.** In Google Search Console, verify the domain and submit `https://sozowellness.institute/sitemap.xml`.

8. **Remove the preview.** Once the final site is live, turn off GitHub Pages (**Settings → Pages**) and delete or disable `.github/workflows/deploy.yml`, so the preview doesn't compete with the real site.
