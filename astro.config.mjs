// @ts-check
// Astro settings (D-0003): static pages, Tailwind through its Vite plugin,
// the Cloudflare adapter for hosting (and, in T-11, the one contact route),
// and the two fonts self-hosted through the Astro Fonts API (DESIGN.md §4).
import { defineConfig, fontProviders } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// Fonts come from the @fontsource packages (Google Fonts' files, OFL,
// pinned in the lockfile), never from a font server at build time, so a
// blocked network cannot make the build ship without them. Only the Latin
// files of the weights DESIGN.md §4 uses: five small files in total.
/** @param {string} pkg @param {string} file @param {number} weight */
const latin = (pkg, file, weight) => ({
  weight,
  style: /** @type {const} */ ('normal'),
  src: /** @type {[string]} */ ([`${pkg}/files/${file}-latin-${weight}-normal.woff2`]),
});

export default defineConfig({
  output: 'static',
  adapter: cloudflare({
    // No photos in version 1: serve images unchanged, no Cloudflare Images binding.
    imageService: 'passthrough',
  }),
  // No logins or visitor sessions on this site: no Cloudflare KV store needed.
  session: false,
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          latin('@fontsource/inter', 'inter', 400),
          latin('@fontsource/inter', 'inter', 500),
          latin('@fontsource/inter', 'inter', 600),
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Lekton',
      cssVariable: '--font-lekton',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          latin('@fontsource/lekton', 'lekton', 400),
          latin('@fontsource/lekton', 'lekton', 700),
        ],
      },
    },
  ],
});
