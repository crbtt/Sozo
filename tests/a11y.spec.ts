// Accessibility: axe (WCAG 2.0/2.1/2.2 A and AA rules) on every page at phone and desktop widths,
// plus structural checks axe doesn't cover: one <h1>, no skipped heading levels, unique IDs.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { allPages } from './pages';

for (const width of [390, 1360]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });
    for (const path of allPages) {
      test(`/${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

for (const path of allPages) {
  test(`/${path} has one h1, ordered headings and unique ids`, async ({ page }) => {
    await page.goto(path);
    const { levels, ids } = await page.evaluate(() => ({
      levels: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1])),
      ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
    }));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.forEach((level, i) => {
      if (i > 0) expect(level - levels[i - 1], `heading h${level} after h${levels[i - 1]}`).toBeLessThanOrEqual(1);
    });
    expect(
      ids.filter((id, i) => ids.indexOf(id) !== i),
      'duplicate ids',
    ).toEqual([]);
  });
}
