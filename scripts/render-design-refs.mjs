// Renders each approved design file in design-source/pages/ to a full-page
// screenshot at 1360px, saved to tests/design-refs/<Name>.png.
// These screenshots are the references the visual tests compare against.
//
// The design files use a design-tool template format that doesn't render as-is.
// For each file this script writes a temporary copy next to the original (so
// relative asset paths still resolve), strips the design-tool wrapper, takes
// the screenshot and deletes the copy.
//
// Usage: npm run refs            (all pages)
//        npm run refs -- LabFamily (only files whose name contains "LabFamily")
import { readdir, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'design-source/pages');
const outDir = path.join(root, 'tests/design-refs');
const WIDTH = 1360;
const filter = process.argv[2];

/** Turn a design file into plain HTML a browser renders faithfully. */
export function unwrapDesign(src) {
  return (
    src
      // design-tool runtime and logic
      .replace(/<script src="\.\/support\.js"><\/script>\s*/g, '')
      .replace(/<script type="text\/x-dc"[\s\S]*?<\/script>\s*/g, '')
      // wrappers: keep their content
      .replace(/<\/?x-dc>/g, '')
      .replace(/<\/?helmet>/g, '')
      .replace(/<sc-if\b[^>]*>/g, '')
      .replace(/<\/sc-if>/g, '')
      // placeholders
      .replace(/\{\{\s*bookHref\s*\}\}/g, 'tel:+14122138195')
      .replace(/\{\{[^}]*\}\}/g, '')
      // videos: show the poster frame, not an arbitrary decoded frame
      .replace(/<video\b[^>]*><\/video>/g, '')
  );
}

const files = (await readdir(pagesDir))
  .filter((f) => f.endsWith('.dc.html'))
  .filter((f) => !filter || f.includes(filter))
  .sort();

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  // Optional: point at a preinstalled Chromium if Playwright's own isn't installed.
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});
const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 }, deviceScaleFactor: 1 });

for (const file of files) {
  const tmp = path.join(pagesDir, `.render-${file}`);
  try {
    await writeFile(tmp, unwrapDesign(await readFile(path.join(pagesDir, file), 'utf8')));
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(outDir, file.replace('.dc.html', '.png'));
    await page.screenshot({ path: out, fullPage: true, animations: 'disabled' });
    console.log(`rendered ${path.relative(root, out)}`);
  } finally {
    await rm(tmp, { force: true });
  }
}

await browser.close();
