// Minimal static server for tests: serves dist/ under SITE_BASE (default "/"),
// like a plain static host would. Unknown paths get dist/404.html with status 404.
// Like Cloudflare, it applies dist/_redirects (at base "/" only, where the live site
// runs) and the "/*" headers in dist/_headers, and never serves those two files.
// Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const port = Number(process.argv[2] || 4321);
const base = (process.env.SITE_BASE || '/').replace(/\/?$/, '/');
const root = path.resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

async function readRules(name) {
  try {
    return (await readFile(path.join(root, name), 'utf8')).split('\n');
  } catch {
    return [];
  }
}

/** "/from /to 301" lines -> Map(from -> { to, status }). */
const redirects = new Map(
  base === '/'
    ? (await readRules('_redirects'))
        .map((line) => line.trim().split(/\s+/))
        .filter(([from, to]) => from?.startsWith('/') && to)
        .map(([from, to, status]) => [from, { to, status: Number(status) || 302 }])
    : [],
);

/** The indented "Name: value" lines under "/*" in _headers. */
const headers = {};
let inSiteWide = false;
for (const line of await readRules('_headers')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (!/^\s/.test(line)) inSiteWide = line.trim() === '/*';
  else if (inSiteWide) {
    const i = line.indexOf(':');
    headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
}

async function resolveFile(urlPath) {
  if (/\/_(redirects|headers)$/.test(urlPath)) return null;
  if (!urlPath.startsWith(base)) return null;
  let file = path.join(root, decodeURIComponent(urlPath.slice(base.length)));
  if (!file.startsWith(root)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const urlPath = new URL(req.url, 'http://x').pathname;
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  const redirect = redirects.get(urlPath);
  if (redirect) {
    res.writeHead(redirect.status, { Location: redirect.to });
    return res.end();
  }
  // Like most static hosts: /foo -> /foo/ when /foo/ is a directory.
  if (!urlPath.endsWith('/') && !path.extname(urlPath)) {
    const dir = await resolveFile(urlPath + '/');
    if (dir) {
      res.writeHead(301, { Location: urlPath + '/' });
      return res.end();
    }
  }
  const file = await resolveFile(urlPath);
  const status = file ? 200 : 404;
  const target = file ?? path.join(root, '404.html');
  try {
    const body = await readFile(target);
    res.writeHead(status, { 'Content-Type': types[path.extname(target)] ?? 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}${base}`));
