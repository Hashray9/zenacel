---
id: INS-0003
title: Astro's Google font provider fails silently offline; bundle Latin files from @fontsource and switch off the adapter's unused Cloudflare bindings
author: Builder-001
date: 2026-12-09
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd
related: D-0003, T-01
---

## Finding
1. **Fonts.** With `fontProviders.google()`, Astro 7.4 downloads the fonts
   during the build. When the network is blocked (as in the cloud session),
   it only logs a warning and the build "passes" with **no fonts at all**.
   The `npm` provider avoids the network but preloads every file of every
   alphabet (21 Inter files) and ignores the `subset` preload filter.
   What works: `fontProviders.local()` pointing at the Latin `.woff2` files
   inside the pinned `@fontsource/inter` and `@fontsource/lekton` packages.
   Result: 5 files, about 90 KB, 2 preloaded (Inter 400 and 500), and a
   missing file breaks the build instead of shipping a fontless page.
2. **The Latin files do not contain "→" (U+2192).** The line link's arrow
   (T-03) will draw in the fallback font. Same as Google Fonts' own Latin
   subset, so the reference page looks the same; T-03 should look at it and
   either accept it, add the `latin-ext`/`symbols` file, or draw the arrow.
3. **Cloudflare adapter defaults.** `@astrojs/cloudflare` 14 turns on a
   Cloudflare Images binding and a KV store for sessions unless told not to.
   This site needs neither: `imageService: 'passthrough'` and
   `session: false` remove them, and `wrangler deploy --dry-run` then shows
   "No bindings found" (a plain static-files Worker).
4. **TypeScript 7 is not usable yet** with `astro check`: `@astrojs/check`
   0.9.12 accepts TypeScript 5 or 6. Pinned 6.0.3.
5. In the sandbox, the build also logs "Unable to fetch the `Request.cf`
   object" (Wrangler's local runtime looks up location data). Harmless; it
   falls back and the build completes.

## What already exists (by name)
- **Fontsource** (<https://fontsource.org>): Google Fonts (and others) as
  versioned npm packages. OFL fonts, MIT tooling, free, very mature. Reuse
  (done).
- **Astro Fonts API** (<https://docs.astro.build/en/guides/fonts/>): stable
  since Astro 6; generates `@font-face`, metric-matched fallbacks (less
  layout shift) and preload links. Adopt (done).
- **Google Fonts CSS link**: the usual approach; sends visitors' IP addresses
  to Google, which matters for privacy notices (T-07). Avoid.
- **Cloudflare Workers Builds** (<https://developers.cloudflare.com/workers/ci-cd/builds/>):
  free CI/CD for Workers, 3,000 build minutes a month, PR preview comments
  via `wrangler versions upload`. Adopt. The newer `wrangler preview`
  (September 2026) is still open beta: avoid for now.

## Why it matters for us
Every later task inherits these choices: new font weights go in
`astro.config.mjs` as more `latin(...)` entries; new Cloudflare features
(T-11 secrets, T-12 analytics) must not re-enable KV or Images by accident.

## Questions I asked myself
- Correctness: can the build pass while the page is broken? It could
  (fonts); now it cannot.
- User reality: phones on slow networks: 2 preloaded files instead of 21.
- Prior art: Fontsource, Astro Fonts API, Workers Builds (above).
- Cost: all free; build minutes are the first limit.
- Boundaries: no font requests to Google from visitors' browsers either.
- Risk: the "→" glyph (point 2).

## Sources
- Installed packages: `astro` 7.4.14 types (`fonts`, `Font.astro`,
  `filter-preloads.js`), `@astrojs/cloudflare` 14.4.10 `dist/index.js`,
  `unifont` npm provider types (2026-12-09).
- [Cloudflare Workers Builds limits and pricing](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) (search result, 2026-12-09)
- [Cloudflare changelog: Worker previews](https://developers.cloudflare.com/changelog/post/2026-09-22-worker-previews/) (2026-09)
- Unverified: exact dashboard labels in Cloudflare (the docs site was not
  reachable from the session; the guide says to look for the closest match).
