// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';

// Host-specific values come from the environment, so the same code builds for
// the GitHub Pages preview (SITE_BASE=/Sozo) and for the final host (SITE_BASE=/).
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  env: {
    schema: {
      // true (default) = noindex on every page and a disallow-all robots.txt.
      PRE_LAUNCH: envField.boolean({ context: 'server', access: 'public', default: true }),
    },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Libre Bodoni',
      cssVariable: '--font-serif',
      weights: [400],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      display: 'swap',
      fallbacks: ['Bodoni 72', 'Didot', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Figtree',
      cssVariable: '--font-sans',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      display: 'swap',
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
    },
  ],
});
