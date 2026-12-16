// @ts-check
// Astro settings (D-0003): static pages, Tailwind through its Vite plugin,
// the sitemap (T-09),
// the Cloudflare adapter for hosting (and, in T-11, the one contact route),
// and the two fonts self-hosted through the Astro Fonts API (DESIGN.md §4).
import { defineConfig, envField, fontProviders } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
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
  // The live address (D-0008): canonical links, the sitemap, robots.txt and
  // the share image's full URL are built from it (T-09).
  site: 'https://zenacel.com',
  output: 'static',
  // Build-time values (T-12: the live site's stats beacon through
  // src/lib/analytics.ts) and the contact form's keys (T-11).
  env: {
    schema: {
      CF_WEB_ANALYTICS_TOKEN: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      WORKERS_CI_BRANCH: envField.string({ context: 'server', access: 'public', optional: true }),
      // T-11: the contact form. The site key is public (it is in the page);
      // the rest are Cloudflare secrets read per request by /api/contact.
      TURNSTILE_SITE_KEY: envField.string({ context: 'server', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  // The sitemap lists real pages only, never the not-found page.
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(new URL(page).pathname) })],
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
