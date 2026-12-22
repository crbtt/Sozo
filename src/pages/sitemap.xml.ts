// sitemap.xml on the canonical domain. Lists every public page; the style guide and 404 are left out.
import type { APIRoute } from 'astro';
import { config } from '../config';
import { canonicalUrl } from '../lib/url';
import { labs } from '../data/labs.json';
import { suites } from '../data/suites.json';
import { areas } from '../data/areas.json';
import { pages as specialties } from '../data/specialties.json';
import { founders, team } from '../data/team.json';

export const GET: APIRoute = () => {
  const paths = [
    '/',
    '/relationship-lab/',
    ...labs.map((l) => `/relationship-lab/${l.slug}/`),
    '/reset-suites/',
    ...suites.map((s) => `/reset-suites/${s.slug}/`),
    '/therapy/',
    ...specialties.map((p) => `/therapy/${p.slug}/`),
    ...areas.map((a) => `/therapy/${a.slug}/`),
    ...[...founders, ...team].flatMap((p) => ('slug' in p ? [`/team/${p.slug}/`] : [])),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${canonicalUrl(p, config.canonicalDomain)}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
