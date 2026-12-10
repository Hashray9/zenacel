---
id: INS-0008
title: The unknown-class check is on; script hooks are data- attributes, never classes
author: Builder-006
date: 2026-12-10
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8
related: P-0001, T-13, INS-0004
---

## Finding
1. **`npm test` now fails on any class that produces no CSS** (P-0001).
   That covers typos (`text-hreo`), Tailwind defaults the theme removed
   (`shadow-lg`, `text-xl`) and wrong breakpoint classes (`max-md:pt-nope`).
   It reads `class` attributes and the strings inside `class:list`, including
   conditional ones. It takes under a second.
2. **A component's own class** (styled in its `<style>` block) is allowed
   only in that file. `eslint.config.mjs` reads the `<style>` blocks when it
   starts, so there is no list to keep up. Using `mark-line` outside
   `Hero.astro` is reported.
3. **On its first run it found three class names that styled nothing**:
   `hero` and `mark` (T-04) and `line-link-arrow` (T-03). Scripts already used
   `data-hero`; nothing else used them. Removed. Lesson: hooks for scripts and
   tests are `data-` attributes, never classes.
4. **Not covered:** classes built at run time from variables
   (`el.classList.add(name)`). Write class names out in full.
5. Setup notes: `astro-eslint-parser` and `@typescript-eslint/parser` have no
   default export (`import * as …`). `@typescript-eslint/parser` 8.75 accepts
   TypeScript up to 6.0, which is what we use; check it before moving to
   TypeScript 7. npm audit shows the same 5 moderate warnings as before (from
   Astro's image tool `svgo`); the new tools add none.

## What already exists (by name)
- **eslint-plugin-better-tailwindcss** 4.12.0
  (<https://github.com/schoero/eslint-plugin-better-tailwindcss>, MIT,
  active): adopted, one rule. Its other rules (class order, line wrapping)
  overlap with `prettier-plugin-tailwindcss`. Avoid them.
- **oxlint-tailwindcss** (oxlint port, also reads Tailwind v4 themes):
  faster, younger. Not needed at this size.
- **eslint-plugin-tailwindcss** 4.x (MIT): weaker unknown-class support for
  v4. Avoid.

## Why it matters for us
Every later task (T-06 onward) gets this check for free. Use `data-`
attributes for script hooks.

## Questions I asked myself
- Correctness: does it catch what P-0001 promised? A guarantee test lints
  sample components and checks the exact list it reports.
- User reality: no visible change; three unused names removed.
- Prior art: above.
- Cost: free, development only; under 1 s per `npm test`.
- Boundaries: ESLint runs one rule; it does not judge code style.
- Risk: a future plugin update could change what counts as unknown; the
  guarantee test would show it.

## Sources
- npm registry, 2026-12-10: versions, licences and peer ranges above.
- The plugin's package code (`lib/rules/no-unknown-classes.js`: the `ignore`
  option), read in the session.
- Probe components linted in the session (results above).
