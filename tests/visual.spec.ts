// Visual fidelity: each designed page, built and rendered at 1360px, is compared
// pixel by pixel with its reference in tests/design-refs/ (made by `npm run refs`).
//
// Tolerance, and why:
// - Per-pixel color threshold 0.1 (pixelmatch default) with anti-aliasing ignored:
//   absorbs sub-pixel text rendering differences.
// - Up to MAX_DIFF_RATIO of pixels may differ: photos are re-encoded to AVIF/WebP
//   by the build and fonts are self-hosted subsets rather than Google's CSS, so
//   glyph rasterisation and image noise differ slightly everywhere. A real layout
//   change (a missing line, a wrong size, a moved section) shifts everything
//   below it and blows far past this limit.
// - Page height may differ by up to MAX_HEIGHT_DELTA px for the same reasons.
// On failure the diff image is attached to the report: look at it, not just the number.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { designedPages } from './pages';

const MAX_DIFF_RATIO = 0.03;
const MAX_HEIGHT_DELTA = 24;

test.use({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });

for (const { path, ref } of designedPages) {
  test(`${ref} matches its design at 1360px`, async ({ page }, testInfo) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const actual = PNG.sync.read(await page.screenshot({ fullPage: true, animations: 'disabled' }));
    const expected = PNG.sync.read(readFileSync(`tests/design-refs/${ref}.png`));

    const width = Math.min(actual.width, expected.width);
    const height = Math.min(actual.height, expected.height);
    const crop = (img: PNG) => {
      const out = new PNG({ width, height });
      PNG.bitblt(img, out, 0, 0, width, height, 0, 0);
      return out;
    };
    const a = crop(actual);
    const e = crop(expected);
    const diff = new PNG({ width, height });
    const changed = pixelmatch(a.data, e.data, diff.data, width, height, { threshold: 0.1 });
    const ratio = changed / (width * height);

    await testInfo.attach(`${ref}-actual.png`, { body: PNG.sync.write(actual), contentType: 'image/png' });
    await testInfo.attach(`${ref}-diff.png`, { body: PNG.sync.write(diff), contentType: 'image/png' });
    console.log(`${ref}: ${(ratio * 100).toFixed(2)}% pixels differ, height ${actual.height} vs ${expected.height}`);

    expect(Math.abs(actual.height - expected.height), 'page height vs design').toBeLessThanOrEqual(MAX_HEIGHT_DELTA);
    expect(ratio, 'share of differing pixels').toBeLessThanOrEqual(MAX_DIFF_RATIO);
  });
}
