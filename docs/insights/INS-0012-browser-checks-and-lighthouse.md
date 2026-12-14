---
id: INS-0012
title: Real-browser checks run through Wrangler; screenshots are for people, not compared
author: Builder-010
date: 2026-12-14
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-08, T-09, T-14, INS-0011
---

## Finding
1. **Today's site passes everything.** Zero axe violations (WCAG 2.2 A/AA)
   on home, privacy and not-found at 360 and 1280 px; no sideways scroll at
   360 / 768 / 1280; every keyboard stop gets the 1 px square outline;
   Lighthouse 100 for performance and accessibility on both pages (best
   practices 96, not budgeted). I broke the built page on purpose (a 2000 px
   box, an image without a description, an unlabelled field) and the checks
   named all three.
2. **Serve with `wrangler dev`, not a generic static server.** It gives the
   same answers as Cloudflare: our 404 page with status 404 and the
   `/privacy` → `/privacy/` redirect (INS-0011). Starts in about 2 s.
3. **Lighthouse counts script files only.** Astro inlines our small scripts,
   so Lighthouse sees 0 KB; the 50 KB budget that counts inline scripts is
   `motion-and-js-budget.test.mjs`. Keep both.
4. **Chromium's favicon request** fails until T-09 adds a favicon; the check
   ignores the browser's own request but not a page's missing file. Console
   "Failed to load resource" lines are replaced by a check that names the URL.
5. **Browser version in cloud sessions.** Sessions share one Chromium at
   `/opt/pw-browsers/chromium`, built for Playwright 1.63; we pin 1.66, so
   `playwright.config.mjs` launches that file when it exists. CI installs the
   matching browser with `npx playwright install --with-deps chromium`.
6. **Lighthouse's default upload is public.** `temporary-public-storage`
   puts reports on a public Google link for 7 days; we use `filesystem` and
   keep them as CI files.

## What already exists (by name)
- **Playwright** (https://playwright.dev, Apache-2.0, Microsoft; very mature):
  runs real Chromium, Firefox and WebKit. Adopted, Chromium only to keep CI
  short. Its picture comparison (`toHaveScreenshot`) is avoided for now:
  fonts draw differently on each machine, so it fails without a real change
  unless pictures are made in a fixed container.
- **axe-core / `@axe-core/playwright`** (https://github.com/dequelabs/axe-core,
  MPL-2.0, Deque; the standard engine, also inside Lighthouse): adopted. It
  finds about half of accessibility problems; the rest (reading order, clear
  words) need a person.
- **Lighthouse CI** (https://github.com/GoogleChrome/lighthouse-ci, Apache-2.0,
  Google; mature): adopted for budgets. Its own server option (`lhci server`)
  would keep history; not worth hosting for one page.
- **Pa11y** (https://pa11y.org, LGPL, free): another accessibility runner,
  uses axe or HTML_CodeSniffer. Avoid: duplicates axe here.
- **Percy / Chromatic** (paid with free tiers): hosted picture comparison.
  Consider only if the owner wants automatic "did the look change?" alerts.

## Why it matters for us
Every later PR is now checked the way a visitor sees it. New pages must be
added to `pages.spec.mjs` and `lighthouserc.json` (T-09 sitemap pages,
anything new).

## For the Second Brain (optional)
- Brain candidate: run browser checks against the host's own local server
  (for example Wrangler for Cloudflare) so status codes and redirects match
  production; keep screenshots as CI files for people rather than comparing
  pictures across machines.

## Questions I asked myself
- Correctness: do the checks fail when they should? Yes, tried with a broken
  page and a stricter Lighthouse score.
- User reality: the phone width (360 px) is checked on every page.
- Prior art: above.
- Cost: free tools; about 2 more CI minutes on ready PRs, 6 s in `npm test`.
- Boundaries: tests and CI only; nothing reaches visitors.
- Risk: none for visitors. Reports never leave GitHub.

## Sources
- [Lighthouse CI configuration](https://googlechrome.github.io/lighthouse-ci/docs/configuration.html) (search summary, 2026-12-14)
- npm registry versions checked 2026-12-14: @playwright/test 1.66.0, @axe-core/playwright 4.14.1, @lhci/cli 0.17.0.
