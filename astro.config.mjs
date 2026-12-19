// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import hostFiles from './integrations/host-files.mjs';

// Host-specific values come from the environment, so the same code builds for
// the GitHub Pages preview (SITE_BASE=/Sozo) and for the final host (SITE_BASE=/).
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  // Writes dist/_redirects and dist/_headers for the host (see docs/DEPLOY.md).
  integrations: [hostFiles()],
  trailingSlash: 'always',
  build: { format: 'directory' },
  env: {
    schema: {
      // true (default) = noindex on every page and a disallow-all robots.txt.
      PRE_LAUNCH: envField.boolean({ context: 'server', access: 'public', default: true }),
    },
  },
  // Self-hosted from src/assets/fonts (see the README there for why they're
  // committed instead of fetched from Google at build time).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Libre Bodoni',
      cssVariable: '--font-serif',
      options: {
        variants: [
          { src: ['./src/assets/fonts/libre-bodoni-latin-400.woff2'], weight: 400, style: 'normal', display: 'swap' },
          {
            src: ['./src/assets/fonts/libre-bodoni-latin-400-italic.woff2'],
            weight: 400,
            style: 'italic',
            display: 'swap',
          },
        ],
      },
      fallbacks: ['Bodoni 72', 'Didot', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.local(),
      name: 'Figtree',
      cssVariable: '--font-sans',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/figtree-latin-variable.woff2'],
            weight: '300 900',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
    },
  ],
});
