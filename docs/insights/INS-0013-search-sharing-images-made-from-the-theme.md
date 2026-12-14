---
id: INS-0013
title: Icons and the share image are made from the project by a script; share pictures need zenacel.com live
author: Builder-011
date: 2026-12-14
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-09, T-10, T-08, D-0008, INS-0011
---

## Finding
1. **Share previews need T-10.** Chat apps and social sites fetch the share
   image from its full address, `https://zenacel.com/og-image.png`. Until
   zenacel.com serves the site (T-10), a shared link shows title and
   description without the picture. The image itself can be seen on any
   preview link at `/og-image.png`.
2. **The images are generated, not drawn.** `design/make-images.mjs`
   (`npm run images`) draws the favicon (SVG, 32, 180, 512 px) and the
   1200 x 630 share image in Chromium from the theme colours, the logo file,
   the hero drawing data, the hero statement and the Inter font, and records
   its inputs in `design/images.lock.json`. A guarantee test fails if the
   inputs change and the files are not remade. Rendering in another
   Chromium can shift pixels slightly; the test compares inputs, not pixels.
3. **Lines twice as thick in the share image.** The hero's 1.1-unit lines
   nearly vanish in a half-size preview; the image uses 2.2. The owner looks
   at it (TESTS_TO_DO #6).
4. **Lighthouse now scores 100 in all four groups** (best practices was 96
   only for the missing favicon).
5. **No `/favicon.ico`.** DESIGN.md asks for SVG + PNGs; every current
   browser and Google read the linked icons. Old tools that ask for
   `/favicon.ico` get our 404. Add one only if the owner wants it.
6. **`sharp` is in `node_modules`** (through Astro) but not a dependency of
   ours; do not import it directly. Playwright is.

## What already exists (by name)
- **Open Graph protocol** (https://ogp.me, free standard, used by WhatsApp,
  LinkedIn, Slack, Facebook): the share tags. Adopted: type, title,
  description, url, image with size; `twitter:card` for X.
- **Evil Martians, "How to Favicon"**
  (https://evilmartians.com/chronicles/how-to-favicon-in-six-files-that-fit-most-needs,
  free article, updated yearly): the modern minimal set (SVG, 180 px Apple
  icon, manifest with 192 / 512 px, optional .ico). We follow DESIGN.md's
  set, close to it; we skip .ico and the 192 px / "maskable" icons.
- **@astrojs/sitemap** (https://docs.astro.build/en/guides/integrations-guide/sitemap/,
  MIT, official): adopted, version 3.7.8, the not-found page filtered out.
- **Satori / astro-og-canvas** (MIT, free): make share images per page at
  build time. Avoid for now: one image for the whole site; a new library is
  more to keep up to date than a 150-line script with the browser we have.
- **sitemaps.org protocol** (https://www.sitemaps.org, free standard): what
  the sitemap follows; robots.txt names it.

## Why it matters for us
T-10 makes the share picture appear; T-12 or any new page gets the tags
for free from `BaseLayout`. Anyone changing colours, the logo or the hero
statement must run `npm run images`.

## For the Second Brain (optional)
- Brain candidate: generate icons and share images from the design tokens
  with a script, and guard them with a test on their inputs, so a colour or
  wording change cannot leave stale images behind.

## Questions I asked myself
- Correctness: do previews link to the right address? Canonical, og:url and
  sitemap all use `https://zenacel.com/<path>/`; tested.
- User reality: most shares happen in WhatsApp on phones; the image keeps
  big text and thick enough lines for a small preview.
- Prior art: above.
- Cost: free; one build-time package (`@astrojs/sitemap`); about 100 KB of
  images in `public/`, the share image 51 KB.
- Boundaries: `package.json` (protected) gains the sitemap package and the
  `images` script; the generator sits in `design/`, beside the logo.
- Risk: none for visitors. Search engines see zenacel.com before it is
  live; harmless until T-10.

## Sources
- [Evil Martians: How to Favicon](https://evilmartians.com/chronicles/how-to-favicon-in-six-files-that-fit-most-needs) (search summary, 2026-12-14; not opened)
- [The Open Graph protocol](https://ogp.me) (known standard; not re-read this session)
- Local checks with `wrangler dev` and Lighthouse, 2026-12-14.
