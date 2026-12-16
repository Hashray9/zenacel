# Visitor stats (Cloudflare Web Analytics)

*Last updated: 2026-12-15, Builder-013 (T-12: first version).* Back to the [map](README.md).

## What it is
Counts visits to the **live** site with Cloudflare Web Analytics: page views,
pages read, where visitors came from, country. No cookies, nothing stored on
the visitor's device. The owner reads the numbers in Cloudflare. The privacy
page says so (row "Visitor counts", approved by the owner, Q-0002).

## How it works
```mermaid
flowchart LR
  O[Owner: Web Analytics site zenacel.com<br/>token saved as build variable<br/>CF_WEB_ANALYTICS_TOKEN] --> WB[Workers Builds on main<br/>WORKERS_CI_BRANCH=main]
  WB --> E[astro:env, astro.config.mjs]
  E --> A[src/lib/analytics.ts<br/>beaconConfig token + branch]
  A -->|both present| L[BaseLayout.astro<br/>script defer beacon.min.js]
  A -->|otherwise| N[no script: previews, CI, laptops]
  L --> V[Visitor's browser] --> CF[Cloudflare Web Analytics]
```

## Connects to
- [Privacy and 404](privacy-404.md): the "Visitor counts" row.
- [Foundation](foundation.md): `astro.config.mjs` declares the two
  build-time values (`env.schema`); build variables never reach the runtime.
- [Quality checks](quality-checks.md): tests and Lighthouse run on builds
  without the beacon, so their numbers never include it.
- [Search and sharing](search-sharing.md): every page uses `BaseLayout`, so
  every page is counted on the live site.

## Rules that must not break
1. The beacon is added only by `beaconConfig` (token and branch `main`); a
   normal build ships none (`tests/guarantees/analytics.test.mjs`,
   `tests/unit/analytics.test.mjs`).
2. Cloudflare's beacon is the only outside script any page may load.
3. The token lives only in Cloudflare's build variables, never in the repo.
4. If stats stop or change provider, change the privacy row in the same PR.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Token not saved yet | No script; the privacy row already describes the counting | `analytics.ts` |
| PR preview builds | No script (branch is not `main`), so the owner's checks are not counted | `analytics.ts` |
| Token pasted with quotes or spaces inside | The build stops with "does not look like a site token" rather than putting it on the page | `analytics.ts` |
| Automatic setup also on in Cloudflare | Visits counted twice; the guide says to turn it off | `WEB_ANALYTICS_SETUP.md` |
| Visitor blocks the script (ad blocker) | Not counted; the page works the same | none |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-15 | Manual beacon in the layout, not Cloudflare's automatic injection | The docs do not confirm automatic injection for a Workers site; manual is visible in code, tested, and skips previews | INS-0015 |
| 2026-12-15 | Token as a Cloudflare build variable, read with `astro:env` | No token in the repo or chat; one owner setting; Astro's supported way to read build values | INS-0015 |
| 2026-12-15 | Count only builds of `main` | Previews and the owner's own checks would inflate the numbers | `WORKERS_CI_BRANCH` |
| 2026-12-15 | Privacy row written as a draft and added to Q-0002 | Copy changes need the owner; the plan asks for the mention | D-0004, BUILD_PLAN T-12 |
| 2026-12-15 | Owner approved the "Visitor counts" row with the rest of the privacy page | Owner's answer | Q-0002 |

## Watch out (cost, speed, size)
- Free. The beacon is a small deferred script loaded after the page; it is
  not counted in the 50 KB budget test (that test reads our built files).
- Lighthouse and the browser checks never load it (no token in CI).

## Code and detail
- `src/lib/analytics.ts`, `src/layouts/BaseLayout.astro`, `astro.config.mjs` (`env`)
- `docs/product/WEB_ANALYTICS_SETUP.md` · INS-0015 · Q-0002
