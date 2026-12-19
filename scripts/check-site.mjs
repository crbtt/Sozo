// Checks a deployed copy of the site: the workers.dev address before launch, then
// https://www.sozowellness.institute on launch day. Dependency-free (Node 22).
//
// Usage:
//   node scripts/check-site.mjs <address> [--launched] [--bare <bare-domain address>]
//
//   node scripts/check-site.mjs https://sozo-website.example.workers.dev
//   node scripts/check-site.mjs https://www.sozowellness.institute --launched --bare https://sozowellness.institute
//
// Without --launched it expects PRE_LAUNCH=true (noindex on every page, robots.txt
// disallowing everything). With --launched it expects the opposite.
// It checks:
//   - every old-site address in src/data/redirects.json, with and without the
//     trailing slash, returns 301 to the right place
//   - the security headers on every page match dist/_headers (when dist/ exists)
//     and *.workers.dev addresses also send X-Robots-Tag: noindex
//   - a made-up address returns status 404 with the site's 404 page
//   - every page in the sitemap returns 200, carries the crisis notice, has the
//     expected robots meta, loads nothing from another site, and has exactly the
//     scripts of the build in dist/ (so nothing was added by the host)
//   - robots.txt and, with --bare, that the bare domain redirects to www
// Exits with status 1 if anything fails.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const launched = args.includes('--launched');
const bareIndex = args.indexOf('--bare');
const bare = bareIndex >= 0 ? args[bareIndex + 1] : null;
const target = args.find((a, i) => !a.startsWith('--') && (bareIndex < 0 || i !== bareIndex + 1));
if (!target) {
  console.error('Usage: node scripts/check-site.mjs <address> [--launched] [--bare <bare-domain address>]');
  process.exit(2);
}
const origin = new URL(target).origin;
const onWorkersDev = new URL(origin).hostname.endsWith('.workers.dev');

const failures = [];
const fail = (what) => failures.push(what);
let checks = 0;
const check = (ok, what) => {
  checks++;
  if (!ok) fail(what);
};

const site = JSON.parse(await readFile(path.join(root, 'src/data/site.json'), 'utf8'));
const { redirects } = JSON.parse(await readFile(path.join(root, 'src/data/redirects.json'), 'utf8'));
/** The crisis notice as it appears in the HTML. */
const crisisHtml = site.crisisNotice.replace(/&/g, '&amp;');

/** The "/*" header lines in dist/_headers, if the site has been built. */
async function expectedHeaders() {
  try {
    const text = await readFile(path.join(root, 'dist/_headers'), 'utf8');
    const out = {};
    let inAll = false;
    for (const line of text.split('\n')) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      if (!/^\s/.test(line)) {
        inAll = line.trim() === '/*';
        continue;
      }
      if (inAll) {
        const i = line.indexOf(':');
        out[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
      }
    }
    return out;
  } catch {
    return null;
  }
}
const headers = await expectedHeaders();
if (!headers) console.log('dist/_headers not found: checking that the headers exist, not their exact values.');
const requiredHeaders = ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'permissions-policy'];

async function get(pathname, base = origin) {
  const res = await fetch(new URL(pathname, base), { redirect: 'manual' });
  const text = res.status === 200 || res.status === 404 ? await res.text() : '';
  return { res, text };
}

/** Run fn over items, a few at a time. */
async function each(items, fn, limit = 6) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length) await fn(queue.shift());
    }),
  );
}

function checkHeaders(res, where) {
  for (const name of requiredHeaders) {
    const value = res.headers.get(name);
    check(value, `${where}: missing ${name}`);
    if (value && headers?.[name]) check(value === headers[name], `${where}: ${name} differs from dist/_headers`);
  }
  const robotsHeader = res.headers.get('x-robots-tag') || '';
  if (onWorkersDev) check(/noindex/i.test(robotsHeader), `${where}: workers.dev copy lacks X-Robots-Tag: noindex`);
  else check(!/noindex/i.test(robotsHeader), `${where}: X-Robots-Tag: noindex on the real address`);
}

/** <script> tags (attributes and inline text), to compare the served page with the build. */
const scriptsOf = (html) => [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].map((m) => m[0]).sort();

// 1. Redirects
await each(redirects, async ({ from, to }) => {
  const source = '/' + from.replace(/^\/|\/$/g, '');
  for (const variant of [source, source + '/']) {
    const { res } = await get(variant);
    const location = res.headers.get('location');
    const where = new URL(location || '', new URL(variant, origin)).href;
    const want = new URL(to, origin).href;
    check(
      res.status === 301 && where === want,
      `redirect ${variant}: got ${res.status} ${location ?? ''}, want 301 ${to}`,
    );
  }
});
console.log(`Redirects: ${redirects.length} old pages checked, with and without the trailing slash.`);

// 2. Pages from the sitemap
const sitemap = await get('/sitemap.xml');
check(sitemap.res.status === 200, `sitemap.xml: status ${sitemap.res.status}`);
const pages = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
check(pages.length > 0, 'sitemap.xml lists no pages');
check(
  [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].every((m) =>
    m[1].startsWith('https://www.sozowellness.institute/'),
  ),
  'sitemap.xml: some addresses are not on https://www.sozowellness.institute',
);
await each(pages, async (pathname) => {
  const { res, text } = await get(pathname);
  check(res.status === 200, `${pathname}: status ${res.status}`);
  if (res.status !== 200) return;
  checkHeaders(res, pathname);
  check(text.includes(crisisHtml), `${pathname}: crisis notice missing or changed`);
  const robots = text.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  if (launched) check(/index, follow/.test(robots), `${pathname}: robots meta is "${robots}", want "index, follow"`);
  else check(/noindex/.test(robots), `${pathname}: robots meta is "${robots}", want noindex before launch`);
  const loads = [...text.matchAll(/<(?:script|img|iframe|video|source)\b[^>]*\bsrc="(https?:\/\/[^"]+)"/g)].map(
    (m) => m[1],
  );
  const links = [...text.matchAll(/<link\b[^>]*\bhref="(https?:\/\/[^"]+)"[^>]*>/g)]
    .filter((m) => !/rel="(?:canonical|alternate)"/.test(m[0]))
    .map((m) => m[1]);
  check(loads.length + links.length === 0, `${pathname}: loads from another site: ${[...loads, ...links].join(' ')}`);
  try {
    const built = await readFile(path.join(root, 'dist', pathname, 'index.html'), 'utf8');
    const served = scriptsOf(text);
    const expected = scriptsOf(built);
    check(
      JSON.stringify(served) === JSON.stringify(expected),
      `${pathname}: scripts differ from the build (${served.length} served, ${expected.length} built); the host may be adding code`,
    );
  } catch {
    // No local build of this page: skip the comparison.
  }
});
console.log(`Pages: ${pages.length} from the sitemap checked.`);

// 3. Not found
const missing = await get('/this-page-does-not-exist-' + Date.now() + '/');
check(missing.res.status === 404, `made-up address: status ${missing.res.status}, want 404`);
check(missing.text.includes(crisisHtml), 'made-up address: not the site’s 404 page');

// 4. robots.txt
const robots = await get('/robots.txt');
check(robots.res.status === 200, `robots.txt: status ${robots.res.status}`);
if (launched) check(/Allow: \//.test(robots.text) && /Sitemap:/.test(robots.text), 'robots.txt still blocks crawling');
else check(/Disallow: \//.test(robots.text), 'robots.txt allows crawling before launch');

// 5. Bare domain
if (bare) {
  for (const p of ['/', '/anxiety', '/therapy/?x=1']) {
    const { res } = await get(p, bare);
    const want = new URL(p, 'https://www.sozowellness.institute').href;
    const location = res.headers.get('location');
    check(
      res.status === 301 && location === want,
      `bare domain ${p}: got ${res.status} ${location ?? ''}, want 301 ${want}`,
    );
  }
  console.log('Bare domain: redirect to www checked.');
}

console.log(`\n${checks} checks against ${origin}${launched ? ' (launched)' : ' (pre-launch)'}.`);
if (failures.length) {
  console.log(`${failures.length} failed:`);
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
console.log('All passed.');
