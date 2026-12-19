// Writes the static host's rule files into dist/ after every build:
//   _redirects  301s for every old-site page in src/data/redirects.json
//   _headers    security headers, with a CSP that allows the site's own inline
//               scripts by SHA-256 hash instead of 'unsafe-inline'
// Cloudflare (docs/DEPLOY.md) reads both and serves neither; other hosts ignore them.
// The build fails if a redirect points at a page or #anchor that doesn't exist.
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/** Inline scripts Astro writes into pages (not external, not JSON-LD data). */
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g;

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** Builds the _redirects text, checking every internal target against the build. */
export async function buildRedirects(redirects, distDir) {
  const seen = new Set();
  const lines = [];
  const problems = [];
  for (const { from, to } of redirects) {
    const source = '/' + from.replace(/^\/|\/$/g, '');
    for (const variant of [source, source + '/']) {
      if (seen.has(variant)) problems.push(`${variant} is listed twice`);
      seen.add(variant);
      lines.push(`${variant} ${to} 301`);
    }
    if (/^https:\/\//.test(to)) continue;
    if (!to.startsWith('/')) {
      problems.push(`${from}: "to" must start with / or https://`);
      continue;
    }
    const [pagePath, anchor] = to.split('#');
    const file = path.join(distDir, pagePath, pagePath.endsWith('/') ? 'index.html' : '');
    let html;
    try {
      html = await readFile(file, 'utf8');
    } catch {
      problems.push(`${from} -> ${to}: no page at ${pagePath}`);
      continue;
    }
    if (anchor && !html.includes(`id="${anchor}"`)) problems.push(`${from} -> ${to}: no #${anchor} on that page`);
  }
  if (problems.length) throw new Error('src/data/redirects.json:\n  ' + problems.join('\n  '));
  return lines.join('\n') + '\n';
}

/** Builds the _headers text from the inline scripts found in the built pages. */
export async function buildHeaders(distDir) {
  const hashes = new Set();
  for (const file of await htmlFiles(distDir)) {
    for (const [, body] of (await readFile(file, 'utf8')).matchAll(INLINE_SCRIPT)) {
      hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    }
  }
  const csp = [
    "default-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self'",
    // Components set style attributes and Astro inlines small <style> blocks.
    "style-src 'self' 'unsafe-inline'",
    ['script-src', "'self'", ...[...hashes].sort()].join(' '),
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
  return `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()

# The workers.dev copies of the site must never compete with www in search results.
https://:name.:account.workers.dev/*
  X-Robots-Tag: noindex
`;
}

export default function hostFiles() {
  return {
    name: 'sozo-host-files',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const root = fileURLToPath(new URL('../', import.meta.url));
        const { redirects } = JSON.parse(await readFile(path.join(root, 'src/data/redirects.json'), 'utf8'));
        await writeFile(path.join(distDir, '_redirects'), await buildRedirects(redirects, distDir));
        await writeFile(path.join(distDir, '_headers'), await buildHeaders(distDir));
        logger.info(`wrote _redirects (${redirects.length} old pages) and _headers`);
      },
    },
  };
}
