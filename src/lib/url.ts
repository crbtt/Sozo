/**
 * Every internal link and public file path goes through url(), so the site works
 * under any base path (/Sozo/ on the preview, / on the final host).
 *   url('/')                       -> /Sozo/
 *   url('/reset-suites/')          -> /Sozo/reset-suites/
 *   url('/#team')                  -> /Sozo/#team
 *   url('video/hero-stones.mp4')   -> /Sozo/video/hero-stones.mp4
 * External links (https:, tel:, mailto:) and same-page anchors (#faq) pass through.
 */
export function url(path: string): string {
  if (/^([a-z][a-z0-9+.-]*:|#)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + path.replace(/^\//, '');
}

/** Absolute URL on the final public domain, for canonical, Open Graph and the sitemap. */
export function canonicalUrl(path: string, domain: string): string {
  return domain.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
}
