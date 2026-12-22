// Host rules written by integrations/host-files.mjs: the old site's redirects,
// the security headers, and a CSP that the site's own scripts pass.
import { test, expect } from '@playwright/test';
import { allPages } from './pages';
import data from '../src/data/redirects.json' with { type: 'json' };

const { redirects } = data;

const atRoot = (process.env.SITE_BASE || '/').replace(/\/?$/, '/') === '/';

test.describe('old-site redirects', () => {
  // The live site runs at "/", and the /Sozo preview host ignores _redirects.
  test.skip(!atRoot, 'redirects only apply when the site is served at /');

  for (const { from, to } of redirects) {
    test(`${from} -> ${to}`, async ({ request }) => {
      for (const variant of [from, from + '/']) {
        const res = await request.get(variant, { maxRedirects: 0 });
        expect(res.status(), variant).toBe(301);
        const location = res.headers()['location'];
        expect(location === to || new URL(location).pathname + new URL(location).hash === to, variant).toBe(true);
      }
      if (to.startsWith('/')) {
        const res = await request.get(to.split('#')[0]);
        expect(res.status()).toBe(200);
        const anchor = to.split('#')[1];
        if (anchor) expect(await res.text()).toContain(`id="${anchor}"`);
      }
    });
  }
});

test.describe('security headers', () => {
  for (const path of ['', 'therapy/anxiety/', 'no-such-page/']) {
    test(`/${path} sends the security headers`, async ({ request }) => {
      const headers = (await request.get(path)).headers();
      expect(headers['content-security-policy']).toContain("default-src 'self'");
      expect(headers['content-security-policy']).not.toMatch(/script-src[^;]*'unsafe-inline'/);
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toContain('camera=()');
    });
  }

  test('_redirects and _headers are not served', async ({ request }) => {
    expect((await request.get('_redirects')).status()).toBe(404);
    expect((await request.get('_headers')).status()).toBe(404);
  });
});

test.describe('content security policy', () => {
  for (const path of allPages) {
    test(`/${path} runs without CSP violations`, async ({ page }) => {
      const violations: string[] = [];
      page.on('console', (msg) => {
        if (/Content Security Policy/i.test(msg.text())) violations.push(msg.text());
      });
      await page.exposeFunction('reportViolation', (v: string) => violations.push(v));
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) =>
          (window as unknown as { reportViolation: (v: string) => void }).reportViolation(
            `${e.violatedDirective}: ${e.blockedURI}`,
          ),
        );
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(violations).toEqual([]);
    });
  }
});
