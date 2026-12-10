---
id: INS-0006
title: The hero logo draws with CSS alone; canvas colours come from the theme as 8-digit hex
author: Builder-004
date: 2026-12-10
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8
related: T-04, T-09, INS-0005
---

## Finding
1. **The logo drawing needs no JavaScript.** Astro builds the SVG from
   `src/lib/hero-mark.ts`; each element carries its place in the sequence
   as a plain number (`style="--i: 3"`, `--l` for a line's length, `--d` for
   a star's delay share), and CSS multiplies it by theme timings in `calc()`.
   No raw units appear outside the theme, so Stylelint stays happy.
2. **Write the resting state first, then animate only inside
   `@media (prefers-reduced-motion: no-preference)` with
   `animation-fill-mode: both` and a `from` keyframe.** Reduced motion, no
   JavaScript and unsupported browsers then all get the finished logo with no
   override rules. A guarantee test now checks every animation on the site
   sits inside that block.
3. **Canvas and rule 1:** canvas needs colours as strings, and `rgba(` is
   forbidden in `src/`. `withAlpha('#f2f2f2', 0.32)` builds `#f2f2f252` from
   the theme's ink. If the ink is ever written as `oklch()`, the lines lose
   their fade but still draw.
4. **Avoid `pathLength` for dash animations**: Safari has an open bug
   (WebKit 258897). Use the real length rounded up.
5. Custom values in Tailwind's `@theme static` (like `--grid-step: 32`) are
   emitted as CSS variables even when no class uses them, so scripts can read
   them; `--grid-template-columns-<name>` creates a `grid-cols-<name>` class.

## What already exists (by name)
- **Vivus** (<https://github.com/maxwellito/vivus>, MIT, 0.4.6, unmaintained
  since 2022): JavaScript SVG line-drawing library. Same technique
  (stroke-dashoffset); avoid, rule 3 and CSS does it.
- **tsParticles** (<https://particles.js.org>, MIT): particle and grid
  backgrounds; the slim bundle is about 39 KB gzipped, most of our 50 KB
  budget. Avoid; ours is 2.9 KB.
- **CSS `stroke-dashoffset` technique** (Jake Archibald, 2013; MDN): adopted.
- **SVG `pathLength`** (MDN, Baseline): avoid for now (point 4).

## Why it matters for us
T-05 to T-07 must follow point 2 for any new motion (only hover states are
allowed anyway). T-09's share image can reuse `hero-mark.ts` for the
finished drawing.

## Questions I asked myself
- Correctness: does the built page match DESIGN.md §6 points and order? Tested.
- User reality: phone at 360 px has no sideways scroll; the drawing sits
  under the text, left-aligned, 340 px max.
- Prior art: above.
- Cost: free; 2.9 KB of JavaScript.
- Boundaries: library code is pure; only `src/scripts/dot-grid.ts` touches
  the browser.
- Risk: the grid redraws every frame; paused off screen and in hidden tabs.

## Sources
- Playwright screenshots of this branch at 360, 768 and 1280 px, normal and
  reduced motion (2026-12-10); positions match `design/reference.html`.
- [Vivus on npm](https://npmjs.com/package/vivus), [tsParticles bundles](https://particles.js.org/guide/bundles),
  [WebKit bug 258897](https://bugs.webkit.org/show_bug.cgi?id=258897),
  [MDN pathLength](https://developer.mozilla.org/docs/Web/SVG/Reference/Attribute/pathLength)
  (search results, 2026-12-10; pages not opened).
