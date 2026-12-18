// Visual fidelity: each designed page, built and rendered at 1360px, is compared
// pixel by pixel with its reference in tests/design-refs/ (made by `npm run refs`).
//
// Tolerance, and why:
// - Per-pixel color threshold 0.1 (pixelmatch default) with anti-aliasing ignored:
//   absorbs sub-pixel text rendering differences.
// - Up to MAX_DIFF_RATIO (1%) of pixels may differ. Photos are re-encoded to
//   AVIF/WebP by the build and fonts are self-hosted rather than loaded from Google,
//   so image noise and glyph edges can differ slightly; the homepage also has a
//   pause button the design doesn't show (~0.1%). When this was written every page
//   was at or below 0.11%. A real layout change (a missing line, a wrong size, a
//   moved section) shifts everything below it and goes far past 1%.
// - Page height may differ by up to MAX_HEIGHT_DELTA px (all pages matched exactly).
// The actual screenshot and the diff image (changed pixels in red) are saved in
// test-results/ and attached to the report: look at them, not just the number.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { designedPages } from './pages';
import { loadEverything } from './helpers';

const MAX_DIFF_RATIO = 0.01;
const MAX_HEIGHT_DELTA = 8;

test.use({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });

for (const { path, ref } of designedPages) {
  test(`${ref} matches its design at 1360px`, async ({ page }, testInfo) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await loadEverything(page);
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

    for (const [name, img] of [
      ['actual', actual],
      ['diff', diff],
    ] as const) {
      const file = testInfo.outputPath(`${ref}-${name}.png`);
      writeFileSync(file, PNG.sync.write(img));
      await testInfo.attach(`${ref}-${name}.png`, { path: file, contentType: 'image/png' });
    }
    console.log(`${ref}: ${(ratio * 100).toFixed(2)}% pixels differ, height ${actual.height} vs ${expected.height}`);

    expect(Math.abs(actual.height - expected.height), 'page height vs design').toBeLessThanOrEqual(MAX_HEIGHT_DELTA);
    expect(ratio, 'share of differing pixels').toBeLessThanOrEqual(MAX_DIFF_RATIO);
  });
}
