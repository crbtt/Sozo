// sitemap.xml on the canonical domain. Lists every public page; the style guide and 404 are left out.
import type { APIRoute } from 'astro';
import { config } from '../config';
import { canonicalUrl } from '../lib/url';
import { labs } from '../data/labs.json';
import { suites } from '../data/suites.json';
import { topics } from '../data/topic-pages.json';
import { founders, team } from '../data/team.json';

export const GET: APIRoute = () => {
  const paths = [
    '/',
    '/relationship-lab/',
    ...labs.map((l) => `/relationship-lab/${l.slug}/`),
    '/reset-suites/',
    ...suites.map((s) => `/reset-suites/${s.slug}/`),
    ...topics.map((t) => `/therapy/${t.slug}/`),
    ...[...founders, ...team].flatMap((p) => ('slug' in p ? [`/team/${p.slug}/`] : [])),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${canonicalUrl(p, config.canonicalDomain)}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
