// robots.txt. While PRE_LAUNCH is true it disallows everything.
// Note: crawlers only read robots.txt at a domain's root, so on the /Sozo/ preview
// this file is informational; the noindex meta tag on every page is what applies there.
import type { APIRoute } from 'astro';
import { config } from '../config';

export const GET: APIRoute = () => {
  const body = config.preLaunch
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${config.canonicalDomain}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
