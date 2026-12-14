# Quality checks: browser, accessibility, speed

*Last updated: 2026-12-14, Builder-011 (T-09: favicon exists; Lighthouse 100 in all four). Before: 2026-12-14, Builder-010 (T-08: first version).* Back to the [map](README.md).

## What it is
Checks that open the built site in a real browser (Chromium, through
Playwright) the way a visitor would. Every page at phone (360 px), tablet
(768 px) and laptop (1280 px) widths: right status, no sideways scroll, one
`h1`, no script errors, no accessibility problems found by axe, a square
focus outline on every keyboard stop. Screenshots are saved for people to
look at. On ready PRs, Lighthouse also scores speed and accessibility.

## How it works
```mermaid
flowchart LR
  B[npm run build<br/>dist/client] --> W[wrangler dev<br/>serves it like Cloudflare]
  W --> PW[Playwright + axe<br/>tests/guarantees/browser/]
  PW --> S[test-results/screenshots/<br/>page-width.png]
  B --> LH[Lighthouse CI<br/>lighthouserc.json<br/>3 runs, median]
  LH --> R[.lighthouseci/reports]
  S & R --> A[CI files: quality-reports<br/>kept 14 days]
```
- `npm test` step **Browser checks** (`npm run test:browser`) runs the
  Playwright part, locally and in CI.
- The CI `check` job runs **Lighthouse budgets** (`npm run lighthouse`) on
  ready PRs only, after `npm test`, and keeps screenshots and reports as the
  run's `quality-reports` files.

## Connects to
- [Foundation](foundation.md): runs after the build and the file-based
  guarantees; the 50 KB JavaScript test there counts inline scripts too.
- [Privacy and 404](privacy-404.md): the not-found page is checked through
  Wrangler with status 404, which also proves T-14's setting works.
- Every page part: a new page goes into the `pages` list in
  `tests/guarantees/browser/pages.spec.mjs`; a new URL for Lighthouse goes
  into `lighthouserc.json`.

## Rules that must not break
1. Zero axe violations (WCAG 2.0, 2.1, 2.2 at A and AA) on every page at 360
   and 1280 px. Fix the page, never the test (CLAUDE.md rule 4).
2. No sideways scroll at 360, 768 or 1280 px (DESIGN.md §5).
3. Lighthouse performance and accessibility at least 95 (median of 3 runs),
   script files under 50 KB.
4. Lighthouse reports go to the run's files only (`target: filesystem`),
   never to Google's public temporary storage.
5. Pages are checked with reduced motion, so screenshots show the finished
   logo; motion itself is guarded by `hero.test.mjs`.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| The not-found page answers 404 | Expected for that page; any other file that fails to load is an error | `pages.spec.mjs` `open()` |
| The browser's own favicon request | Not counted (the favicon exists since T-09); a page's own missing file is | `pages.spec.mjs` `open()` |
| Cloud session vs CI browser | Sessions use the shared Chromium at `/opt/pw-browsers/chromium`; CI and laptops use `npx playwright install chromium` | `playwright.config.mjs` |
| Owner's laptop without the browser | `npm test` fails at "Browser checks" with Playwright's "run npx playwright install" message | `playwright.config.mjs` |
| Docs-only PR | Chromium is not installed and no browser step runs | `.github/workflows/ci.yml` |
| Scripts inlined into the page | Lighthouse's script size counts files only (0 KB today); the built-file test counts inline scripts | `motion-and-js-budget.test.mjs` |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-14 | Serve the site with `wrangler dev` for the browser checks, not a hand-written server | Same answers as Cloudflare (404 page, trailing-slash redirect) | INS-0011, INS-0012 |
| 2026-12-14 | Screenshots are saved, not compared against stored pictures | Font drawing differs between machines, so picture comparison fails without a real change; people look at them instead | INS-0012 |
| 2026-12-14 | Lighthouse in CI only, on ready PRs; browser checks in `npm test` | Lighthouse adds about a minute; the plan says "on ready PRs" | BUILD_PLAN T-08 |
| 2026-12-14 | Also check square focus outlines with the keyboard | CLAUDE.md rule 4 and DESIGN.md §10; cheap with a browser already open | CLAUDE.md |
| 2026-12-14 | Browser specs live in `tests/guarantees/browser/` (append-only) as `.spec.mjs` | They are guarantees; the name keeps them out of `node --test` | CLAUDE.md rule 7 |

## Watch out (cost, speed, size)
- `npm test` grows by about 6 s. CI grows by about 1 minute (Chromium
  install) plus about 1 minute of Lighthouse on ready PRs. GitHub Actions is
  free for public repositories; private ones get 2,000 free minutes a month.
- About 30 MB more in `node_modules` (Lighthouse); nothing reaches visitors.

## Code and detail
- `playwright.config.mjs`, `tests/guarantees/browser/pages.spec.mjs`, `lighthouserc.json`
- `.github/workflows/ci.yml` (steps "Install Chromium", "Lighthouse budgets", "Keep screenshots")
- `DESIGN.md` §5, §10 · INS-0012
