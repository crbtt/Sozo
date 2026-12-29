// Renders each approved design file in design-source/pages/ to a full-page
// screenshot at 1360px, saved to tests/design-refs/<Name>.png.
// These screenshots are the references the visual tests compare against.
//
// The design files use a design-tool template format that doesn't render as-is.
// For each file this script writes a temporary copy next to the original (so
// relative asset paths still resolve), strips the design-tool wrapper, takes
// the screenshot and deletes the copy.
//
// The designs' booking condition (<sc-if value="{{ bookByPhone }}">, around
// "Online booking is coming soon") follows bookingUrl in src/config.ts, as the
// site does: with an https:// booking link those blocks are left out.
//
// The designs draw every signature program card without a "Coming soon" label.
// Programs with comingSoon: true in src/data/programs.json get the label here,
// styled as in src/components/ProgramCards.astro, so the references follow the data.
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

/** Booking by phone unless src/config.ts has an https:// bookingUrl (the rule in src/config.ts). */
export async function readBooking() {
  const configSrc = await readFile(path.join(root, 'src/config.ts'), 'utf8');
  const match = configSrc.match(/bookingUrl:\s*'([^']*)'/);
  if (!match) throw new Error('bookingUrl not found in src/config.ts');
  const url = match[1].trim();
  const bookByPhone = !/^https:\/\//i.test(url);
  return { bookByPhone, bookHref: bookByPhone ? 'tel:+14122138195' : url };
}

/** Names of the signature programs marked comingSoon in src/data/programs.json. */
export async function readComingSoon() {
  const { programs } = JSON.parse(await readFile(path.join(root, 'src/data/programs.json'), 'utf8'));
  return programs.filter((p) => p.comingSoon).map((p) => p.name);
}

const COMING_SOON_LABEL =
  '<p style="margin: 0 0 12px; font-size: 15px; line-height: 1.5; font-weight: 600; color: #2B5F65">Coming soon</p>';

/** Put the "Coming soon" label above the title of each named program card. */
export function addComingSoon(src, names) {
  return src.replace(/(<li\b[^>]*>)(<h3\b[^>]*>([^<]*)<\/h3>)/g, (card, li, title, name) =>
    names.includes(name.trim()) ? li + COMING_SOON_LABEL + title : card,
  );
}

/** Turn a design file into plain HTML a browser renders faithfully. */
export function unwrapDesign(src, { bookByPhone = true, bookHref = 'tel:+14122138195' } = {}) {
  return (
    src
      // booking-by-phone blocks: drop them when online booking is on
      .replace(/<sc-if value="\{\{\s*bookByPhone\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (_, inner) =>
        bookByPhone ? inner : '',
      )
      // design-tool runtime and logic
      .replace(/<script src="\.\/support\.js"><\/script>\s*/g, '')
      .replace(/<script type="text\/x-dc"[\s\S]*?<\/script>\s*/g, '')
      // wrappers: keep their content
      .replace(/<\/?x-dc>/g, '')
      .replace(/<\/?helmet>/g, '')
      .replace(/<sc-if\b[^>]*>/g, '')
      .replace(/<\/sc-if>/g, '')
      // placeholders
      .replace(/\{\{\s*bookHref\s*\}\}/g, bookHref)
      .replace(/\{\{[^}]*\}\}/g, '')
      // videos: show the poster frame, not an arbitrary decoded frame
      .replace(/<video\b[^>]*><\/video>/g, '')
  );
}

const files = (await readdir(pagesDir))
  .filter((f) => f.endsWith('.dc.html'))
  .filter((f) => !filter || f.includes(filter))
  .sort();

const booking = await readBooking();
const comingSoon = await readComingSoon();
console.log(booking.bookByPhone ? 'booking by phone' : `online booking: ${booking.bookHref}`);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  // Optional: point at a preinstalled Chromium if Playwright's own isn't installed.
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});
const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 }, deviceScaleFactor: 1 });

for (const file of files) {
  const tmp = path.join(pagesDir, `.render-${file}`);
  try {
    const design = await readFile(path.join(pagesDir, file), 'utf8');
    await writeFile(tmp, addComingSoon(unwrapDesign(design, booking), comingSoon));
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
