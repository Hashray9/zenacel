# Search and sharing: addresses, sitemap, icons, share image

*Last updated: 2026-12-14, Builder-011 (T-09: first version).* Back to the [map](README.md).

## What it is
What search engines and chat apps read: each page's title and description,
its one official address (canonical), the sitemap, `robots.txt`, the browser
tab and home-screen icons, and the picture shown when someone shares a link
(Open Graph). Nothing here is visible on the page itself.

## How it works
```mermaid
flowchart LR
  A[astro.config.mjs<br/>site: https://zenacel.com] --> L[BaseLayout.astro<br/>canonical, og:*, icons]
  A --> SM[@astrojs/sitemap<br/>sitemap-index.xml, sitemap-0.xml]
  A --> RB[src/pages/robots.txt.ts]
  C[src/content/site.ts<br/>titles, descriptions, statement] --> L
  C --> MK
  T[theme.css colours, stroke<br/>logo mark, hero-mark.ts<br/>Inter font] --> MK[design/make-images.mjs<br/>npm run images, Chromium]
  MK --> P[public/: favicon.svg, favicon-32.png,<br/>apple-touch-icon.png, icon-512.png,<br/>og-image.png, site.webmanifest]
  MK --> LK[design/images.lock.json]
  P --> D[dist/client]
  L & SM & RB --> D
```

## Connects to
- [Foundation](foundation.md): `site` lives in `astro.config.mjs`; files in
  `public/` are copied to `dist/client` as they are.
- [Hero](hero.md): the share image redraws the finished logo drawing from
  `src/lib/hero-mark.ts` and the statement from the content file.
- [Privacy and 404](privacy-404.md): privacy has its own title and
  description; the not-found page says `noindex`, has no canonical address
  and is left out of the sitemap.
- [Quality checks](quality-checks.md): the browser checks open every page;
  Lighthouse scores search (SEO) and best practices at 100.
- T-10 (domain): every address points to `https://zenacel.com`; share
  previews show the picture only once that domain serves the site.

## Rules that must not break
1. One canonical link per real page, `https://zenacel.com` + the page's path
   **with the final slash** (`/privacy/`), the form Cloudflare serves
   without a redirect (INS-0011). The sitemap uses the same addresses.
2. The not-found page never claims an address: `noindex`, no canonical, no
   `og:url`, not in the sitemap.
3. Icons and the share image are **made, not drawn by hand**: change the
   theme colours, the logo, the drawing or the hero statement, then run
   `npm run images` and commit `public/` and `design/images.lock.json`.
   `tests/guarantees/search-sharing.test.mjs` fails until you do.
4. No hex colours in `src/`: the generator reads them from `theme.css`; only
   the generated files in `public/` contain them.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Link shared before T-10 | The preview shows title and description, but the picture's address (zenacel.com) does not answer yet, so no picture | INS-0013 |
| The `*.workers.dev` address is found by a search engine | Its pages name zenacel.com as canonical, so search engines list zenacel.com | `BaseLayout.astro` |
| A tool asks for `/favicon.ico` | 404 (DESIGN.md asks for SVG + PNGs only); browsers and Google use the linked icons | INS-0013 |
| Links on the site say `/privacy` | One redirect to `/privacy/`; links kept as they are (a guarantee test names them) | INS-0011 |
| A new page is added | It gets canonical and share tags from `BaseLayout` and enters the sitemap by itself; add it to the browser checks | `quality-checks.md` |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-14 | Images made by a script with Chromium (Playwright), committed to `public/` | No new image package; the same browser as the checks; every value from the project | INS-0013 |
| 2026-12-14 | The share image draws the logo lines twice as thick as the hero (2.2 instead of 1.1 units) | Share previews are often shown at half size, where 1.1 units nearly vanishes; owner looks at the image | BUILD_PLAN T-09, INS-0013 |
| 2026-12-14 | A web app manifest (`site.webmanifest`) with the 512 px icon | DESIGN.md §8 asks for a 512 px icon; the manifest is how Android finds it | DESIGN.md §8 |
| 2026-12-14 | No `og:image:alt` and no short app name | Both would be new words; copy changes need the owner (D-0004) | D-0004 |
| 2026-12-14 | `robots.txt` built from `site` (an Astro endpoint), not a fixed file | One place holds the address | `src/pages/robots.txt.ts` |

## Watch out (cost, speed, size)
- The icon links and tags add about 1 KB to each page. Images are loaded
  only by browsers for the tab and by apps when sharing (share image 51 KB).
- `@astrojs/sitemap` runs at build time only; nothing reaches visitors.

## Code and detail
- `astro.config.mjs`, `src/layouts/BaseLayout.astro`, `src/pages/robots.txt.ts`, `src/lib/share-image.ts`
- `design/make-images.mjs`, `design/images.lock.json`, `public/`
- `tests/guarantees/search-sharing.test.mjs` · DESIGN.md §8 · D-0008 · INS-0011, INS-0013
