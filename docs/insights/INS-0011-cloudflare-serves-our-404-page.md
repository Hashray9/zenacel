---
id: INS-0011
title: Cloudflare now answers unknown addresses with our 404 page; pages redirect to a trailing slash
author: Builder-009
date: 2026-12-14
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-14, P-0002, INS-0010, T-09
---

## Finding
1. **The setting works.** With `"assets": { "not_found_handling": "404-page" }`
   in `wrangler.jsonc`, `wrangler dev` on the built site answered `/nope` and
   `/a/b/c.png` with status 404 and our "Page not found" page (8 KB), `/`
   and `/privacy/` with 200. The Astro adapter copies the setting into
   `dist/client/wrangler.json`, the file `wrangler deploy` reads (through
   `.wrangler/deploy/config.json`). A guarantee test checks both files.
2. **Pages redirect to a trailing slash.** `/privacy` answers 307 and sends
   the browser to `/privacy/` (Cloudflare's default `html_handling`,
   `auto-trailing-slash`, with Astro's `privacy/index.html`). It was like
   this before T-14 and visitors do not notice. T-09 (canonical URL,
   sitemap) must use the same form everywhere, `/privacy/` today, or change
   Astro's `trailingSlash` / `build.format` on purpose.
3. **`/404` itself answers 200.** Harmless; T-09 leaves it out of the
   sitemap (INS-0010).
4. Cloudflare looks for the **nearest** `404.html` going up the path, so a
   folder could have its own; we have one at the root only.

## What already exists (by name)
- **Cloudflare Workers static assets routing** (`not_found_handling`,
  `html_handling`;
  https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/):
  the platform feature we use. Free. Their static-site guide recommends
  `404-page`. Adopt (done).
- **Astro's `src/pages/404.astro` convention** (https://docs.astro.build/en/basics/astro-pages/#custom-404-error-page):
  builds `404.html`, which hosts pick up. Free, MIT. Already in use (T-07).
- **Netlify and GitHub Pages** serve a root `404.html` automatically, with no
  setting. Learn: Cloudflare Workers needs the one line; leaving it out gives
  an empty 404. Nothing to reuse.
- **`single-page-application` mode**: avoid; it answers every wrong address
  with the home page and status 200, which misleads visitors and search engines.

## Why it matters for us
Mistyped or old links now land on a page with the header and a link home
instead of a blank screen. T-09 must pick one address form (with or without
the final slash) for canonical links and the sitemap.

## Questions I asked myself
- Correctness: does the deployed config keep the setting? Yes, the adapter
  copies it; tested.
- User reality: a visitor with a mistyped link on a phone sees our page and
  one tap home.
- Prior art: above.
- Cost: free; no code shipped to the browser.
- Boundaries: one line in a protected file; the owner approved P-0002 and
  approves the PR.
- Risk: low; only unknown addresses change. Undo: delete the line.

## Sources
- [Cloudflare: Static Site Generation routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/) (read through search summary, 2026-12-14)
- [Cloudflare: HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling) (search summary, 2026-12-14)
- Local test with `wrangler dev`, 2026-12-14 (this session).
