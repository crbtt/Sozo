// Behavior: mobile menu, hero video pause control, reduced motion, privacy and layout at key widths.
import { test, expect } from '@playwright/test';
import { allPages } from './pages';

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, closes on Escape and returns focus to the toggle', async ({ page }) => {
    await page.goto('relationship-lab/');
    const toggle = page.locator('summary', { hasText: 'Menu' });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('navigation', { name: 'Menu' })).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Menu' })).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('closes on an outside click and after choosing a link', async ({ page }) => {
    await page.goto('');
    const toggle = page.locator('summary', { hasText: 'Menu' });
    const menu = page.getByRole('navigation', { name: 'Menu' });
    await toggle.click();
    await expect(menu).toBeVisible();
    await page.mouse.click(10, 400);
    await expect(menu).toBeHidden();
    await toggle.click();
    await menu.getByRole('link', { name: 'Our Team' }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#team$/);
  });

  test('menu items are at least 44px tall', async ({ page }) => {
    await page.goto('');
    await page.locator('summary', { hasText: 'Menu' }).click();
    for (const box of await page
      .getByRole('navigation', { name: 'Menu' })
      .getByRole('link')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
      expect(box).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('hero video', () => {
  test('plays muted and can be paused and resumed', async ({ page }) => {
    await page.goto('');
    const video = page.locator('[data-bg-video] video').first();
    const button = page.getByRole('button', { name: /(pause|play) video \(stacking stones\)/i });
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.muted)).toBe(true);
    await button.click();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await expect(button).toHaveAccessibleName(/^play/i);
    await button.click();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  });

  test('does not autoplay with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    await page.waitForTimeout(500);
    expect(await page.locator('video').evaluateAll((vs) => vs.every((v) => (v as HTMLVideoElement).paused))).toBe(true);
  });
});

test.describe('privacy', () => {
  for (const path of allPages) {
    test(`/${path} makes no third-party requests`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      const outside: string[] = [];
      page.on('request', (req) => {
        if (new URL(req.url()).origin !== origin && !req.url().startsWith('data:')) outside.push(req.url());
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');
      expect(outside).toEqual([]);
    });
  }
});

test.describe('every page', () => {
  for (const path of allPages) {
    test(`/${path}: noindex while pre-launch, crisis notice in footer`, async ({ page }) => {
      await page.goto(path);
      if (process.env.PRE_LAUNCH !== 'false') {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      }
      await expect(page.locator('footer')).toContainText(
        'We don’t provide emergency care through this site. In the U.S., call or text 988 for the Suicide & Crisis Lifeline, or call 911 in an emergency.',
      );
    });
  }

  for (const width of [390, 768, 1024, 1140, 1141, 1440]) {
    test(`no sideways scrolling at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of allPages) {
        await page.goto(path);
        // body clips sideways overflow as a safety net; lift it so real overflow shows.
        await page.addStyleTag({ content: 'body { overflow-x: visible !important; }' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `/${path}`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe('keyboard', () => {
  for (const path of ['', 'relationship-lab/partnership/']) {
    test(`/${path}: skip link comes first and moves focus to main`, async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page.locator('main')).toBeFocused();
    });
  }

  test('hero video pause button is reachable by Tab and works with Enter', async ({ page }) => {
    await page.goto('');
    const button = page.getByRole('button', { name: /video \(stacking stones\)/i });
    for (let i = 0; i < 20 && !(await button.evaluate((b) => b === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAccessibleName(/^play/i);
  });

  test('every focusable element shows a visible outline', async ({ page }) => {
    await page.goto('relationship-lab/partnership/');
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const s = getComputedStyle(el);
        return { width: parseFloat(s.outlineWidth), style: s.outlineStyle, tag: el.tagName };
      });
      if (outline.tag === 'BODY') break; // tabbed past the last element
      expect(outline.style, `${outline.tag} #${i}`).not.toBe('none');
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  });
});
