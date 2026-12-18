// Link check: crawls the built site through a running server, starting at the
// base URL, and reports broken internal links, missing #anchors and missing assets
// (href, src, srcset, poster, preload links, CSS url()).
//
// Usage: npm run build, node scripts/serve.mjs &, then node scripts/check-links.mjs [startUrl]
// npm run test:links does both. External links (https://other-site, tel:, mailto:) are listed, not fetched.
const start = new URL(process.argv[2] || `http://localhost:4321${(process.env.SITE_BASE || '/').replace(/\/?$/, '/')}`);
const origin = start.origin;
const base = start.pathname;

const pages = new Map(); // url (no hash) -> { ids:Set, status }
const assets = new Map(); // url -> status
const refs = []; // { from, to }
const external = new Set();
// The style guide and 404 page aren't linked from the site, so start from them too.
const queue = [start.href, new URL('styleguide/', start).href, new URL('404.html', start).href];

const attr = (html, re) => [...html.matchAll(re)].map((m) => m[1].replace(/&amp;/g, '&'));

async function fetchStatus(url) {
  const res = await fetch(url, { redirect: 'manual' });
  return {
    status: res.status,
    type: res.headers.get('content-type') || '',
    body: res.status === 200 ? await res.text() : '',
  };
}

while (queue.length) {
  const pageUrl = queue.shift();
  if (pages.has(pageUrl)) continue;
  const { status, type, body } = await fetchStatus(pageUrl);
  const ids = new Set(attr(body, /\sid="([^"]+)"/g));
  pages.set(pageUrl, { status, ids });
  if (status !== 200 || !type.includes('html')) continue;

  const hrefs = attr(body, /<a\b[^>]*\shref="([^"]+)"/g);
  const assetUrls = [
    ...attr(body, /<(?:img|video|source|script)\b[^>]*\ssrc="([^"]+)"/g),
    ...attr(body, /\sposter="([^"]+)"/g),
    ...attr(body, /<link\b[^>]*\shref="([^"]+)"/g),
    ...attr(body, /\ssrcset="([^"]+)"/g).flatMap((s) => s.split(',').map((part) => part.trim().split(/\s+/)[0])),
    ...attr(body, /url\("?([^")]+)"?\)/g),
  ];

  for (const href of hrefs) {
    const target = new URL(href, pageUrl);
    if (target.origin !== origin) {
      external.add(target.href);
      continue;
    }
    refs.push({ from: pageUrl, to: target.href });
    const clean = target.href.split('#')[0];
    if (!pages.has(clean)) queue.push(clean);
  }
  for (const src of assetUrls) {
    const target = new URL(src, pageUrl);
    if (target.origin !== origin) {
      // canonical / og URLs point at the final domain on purpose
      external.add(target.href);
      continue;
    }
    if (!assets.has(target.href)) assets.set(target.href, null);
    if (!target.pathname.startsWith(base)) assets.set(target.href, 'outside base path');
  }
}

for (const [url, status] of assets) {
  if (status) continue;
  assets.set(url, (await fetch(url)).status);
}

const problems = [];
for (const { from, to } of refs) {
  const [clean, hash] = to.split('#');
  const target = pages.get(clean);
  if (!new URL(to).pathname.startsWith(base)) problems.push(`${from} -> ${to}: outside base path ${base}`);
  else if (!target || target.status !== 200) problems.push(`${from} -> ${to}: HTTP ${target?.status}`);
  else if (hash && !target.ids.has(decodeURIComponent(hash)))
    problems.push(`${from} -> ${to}: no element with id "${hash}"`);
}
for (const [url, status] of assets) if (status !== 200) problems.push(`asset ${url}: ${status}`);

console.log(`Checked ${pages.size} pages, ${refs.length} links, ${assets.size} assets under ${start.href}`);
console.log(`External links (not fetched): ${[...external].length}`);
for (const url of [...external].sort()) console.log(`  ${url}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of [...new Set(problems)]) console.error(`  ${p}`);
  process.exit(1);
}
console.log('No broken links.');
