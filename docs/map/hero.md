# Hero: logo drawing and dot grid

*Last updated: 2026-12-16 (owner fix: background lines left to right only, six of them). Before: 2026-12-16 (owner fix: lines draw bottom to top); first version 2026-12-10, Builder-004 (T-04).* Back to the [map](README.md).

## What it is
The first screen: the intro line, the headline (the page's only `h1`),
"Start a project", the Zenacel mark drawing itself from points on the right,
and a faint dot grid with six lines gliding left to right behind it all (`DESIGN.md` §5,
§6, §10). Under 960 px the drawing moves under the text.

## How it works
```mermaid
flowchart LR
  G[src/lib/hero-mark.ts<br/>points, lines, seeded stars] -->|build time| H[Hero.astro<br/>plain SVG]
  T[src/styles/theme.css<br/>timings, stroke, --grid-*] --> H
  H -->|CSS keyframes, only with<br/>no-preference motion| D[Logo draws in ~3.6 s]
  T -->|getComputedStyle| S[src/scripts/dot-grid.ts<br/>canvas]
  L[src/lib/dot-grid.ts<br/>read theme, spawn, move] --> S
  S -->|data-paused on the hero| H
  C[src/content/site.ts<br/>hero words, a11y label] --> H
```

## Connects to
- [Header, footer, line link](header-footer.md): uses `LineLink` for
  "Start a project"; the header's logo link `#top` lands on the hero
  (`id="top"`).
- [Foundation](foundation.md): theme tokens and the content file.
- T-05 sections go under `<Hero />` in `src/pages/index.astro`.
- T-09 share image: "finished logo drawing on the right" can reuse
  `src/lib/hero-mark.ts` (same points, same seed).

## Rules that must not break
1. Points, lines, viewBox and stars match `DESIGN.md` §6
   (`tests/unit/hero-mark.test.mjs`, `tests/guarantees/hero.test.mjs`).
2. The drawing's resting state is the finished logo; every `animation` sits
   inside `@media (prefers-reduced-motion: no-preference)`
   (`tests/guarantees/hero.test.mjs`, applies to the whole site).
3. Only opacity, transform and stroke-dashoffset animate (rule 3, existing test).
4. The canvas reads every value from the theme; a missing value means no
   grid, not a wrong one (`readGridTheme`, unit and guarantee tests).
5. `src/lib/` never calls `Math.random`, `Date.now` or `new Date()`;
   randomness and time are passed in (rule 8, guarantee test).

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| No JavaScript | Logo still draws (CSS only); no grid | `Hero.astro` |
| Reduced motion | Finished logo, still stars, still grid redrawn on resize | `Hero.astro`, `dot-grid.ts` |
| Reduced motion switched on while the page is open | Grid stops and redraws still | `dot-grid.ts` (`change` listener) |
| Hero scrolled off screen or tab hidden | Grid loop stops; twinkling stars pause (`data-paused`) | `dot-grid.ts`, `Hero.astro` |
| 120 Hz screen | Lines move at the same speed as on 60 Hz (time-based) | `framesBetween` |
| Coming back after a long pause | Lines move at most 3 frames' worth, no jump | `framesBetween` |
| Ink colour not written as hex | Lines drawn without the fade | `withAlpha` returns null |
| Canvas smaller than one grid step | Lines still spawn, no crash | `spawnSignal` |
| High-density screen | Canvas at up to 2× pixels | `dot-grid.ts` |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-10 | The SVG is built at build time from a TS module, not by a browser script as on the reference page | Works without JavaScript; no layout shift; testable | reference page, rule 3 |
| 2026-12-10 | Line dash length is the length rounded up, not `pathLength="1"` | Safari has a known bug with `pathLength` and dash animations | WebKit bug 258897 |
| 2026-12-10 | Animations sit only inside `prefers-reduced-motion: no-preference`; the default is the finished state | Safer than overriding with `reduce`: an unsupported query still shows the logo | DESIGN.md §10 |
| 2026-12-10 | Star seed 11 and Park–Miller generator, same order as the reference | The stars sit exactly where they do on the reference page | reference page |
| 2026-12-10 | Line speed per 1/60 s of real time, capped at 3 frames | DESIGN.md says "per frame"; 120 Hz screens would double it | DESIGN.md §6 |
| 2026-12-10 | Lines start with their bright end at the edge (reference: 80 px before it) | Simpler; no visible difference | reference page |
| 2026-12-16 | Lines draw bottom to top (owner's request): the keyframe starts at `stroke-dashoffset: calc(var(--l) * var(--draw-direction))` with `--draw-direction: -1px` in the theme; edge coordinates stay top-first | The guarantee pins each edge's x1/y1 as the upper point; reversing in CSS changes only the direction. `calc(-1 * var(--l))` (no unit) snapped instead of animating in Chromium | owner, 2026-12-16 |
| 2026-12-16 | Background lines only travel left to right on rows, six at once (was: rows or columns, four) | Owner's request. `spawnSignal` always picks a row; `advance` and the drawing still handle columns, so the old unit test for them stays | owner, 2026-12-16 |
| 2026-12-10 | Twinkling stars also pause off screen | Saves battery; nobody sees them | rule 3 spirit |
| 2026-12-10 | Canvas colours as 8-digit hex built from `--color-ink` | Rule 1 forbids `rgba(` in `src/`; the colour still comes from the theme | CLAUDE.md rule 1 |
| 2026-12-10 | Intro max width 34em, 28 px above and 56 px below the h1 | DESIGN.md is silent; taken from the reference page | reference page |
| 2026-12-10 | Star radii and opacity ranges in `hero-mark.ts`, timings in the theme | Stars are SVG geometry in mark units, like the points | DESIGN.md §6 |

## Watch out (cost, speed, size)
- JavaScript: the hero adds one 2.9 KB inline script (3.5 KB on the page in total; budget 50 KB, tested).
- 40 twinkling stars animate opacity only (GPU-friendly); paused off screen.
- The canvas redraws every dot each frame (about 1,000 at 1280 × 740):
  cheap, but if a later design fills the page with it, draw the dots once
  to an offscreen canvas.

## Code and detail
- `src/components/Hero.astro`, `src/lib/hero-mark.ts`, `src/lib/dot-grid.ts`, `src/scripts/dot-grid.ts`
- `tests/unit/hero-mark.test.mjs`, `tests/unit/dot-grid.test.mjs`, `tests/guarantees/hero.test.mjs`
- `DESIGN.md` §5, §6, §10 · INS-0006
