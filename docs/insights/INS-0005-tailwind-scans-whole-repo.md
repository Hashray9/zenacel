---
id: INS-0005
title: Tailwind v4 was reading tests/ and docs/ and shipping their example classes; now src/ only
author: Builder-003
date: 2026-12-10
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd
related: T-02, T-03, INS-0004
---

## Finding
1. **Tailwind v4 finds class names in every file of the repository** (except
   `.gitignore`d ones), including comments and Markdown. Since T-02, the
   guarantee tests contain deliberately bad examples (`py-[130px]`,
   `md:text-[#fff]`, `w-[190px]`), and Tailwind shipped them as real CSS on
   the live page. Words in comments became classes too: "transition" became a
   `.transition` rule that animates colours, shadows and filters (against
   rule 3). Fix: `@import 'tailwindcss' source(none); @source '../';` in
   `theme.css` (only `src/`), plus `@source not inline('transition')`.
   `tests/guarantees/built-css.test.mjs` keeps it that way.
2. The T-02 guards did not notice because they check the source, not what
   Tailwind generates. The new rule-3 test reads the built CSS, which is why
   it caught it on its first run. Lesson: check outputs, not only inputs.
3. **No Inter file in @fontsource contains "→" (U+2192)**, in any subset (the
   same as Google Fonts). The arrow always uses the visitor's system font.
   It looks fine in Chromium; kept as text as DESIGN.md says.
4. Rule 3 means hover effects cannot fade colours or grow widths: the line
   link scales a 260 px line from 0.7308 to 1 instead.

## What already exists (by name)
- **Tailwind `@source` / `source(none)`** (<https://tailwindcss.com/docs/detecting-classes-in-source-files>):
  the official way to limit scanning. Adopted.
- **IntersectionObserver** (browser built-in, all current browsers): used for
  the current-section highlight, as in the reference page. Adopted; no
  scroll-spy library needed.
- **Bootstrap Scrollspy / Gumshoe**: scroll-spy libraries; not needed for
  ten lines of code and against rule 3's "no library" spirit. Avoid.

## Why it matters for us
Any later task that writes class names in tests or docs is now safe. T-04's
canvas script must not use the word "transition" as a class either (excluded
anyway).

## For the Second Brain (optional)
- Brain candidate: with Tailwind v4, set `source(none)` and `@source` the app
  folder from day one, and test the built CSS, not only the source.

## Questions I asked myself
- Correctness: does the shipped CSS match what we wrote? It did not; now tested.
- User reality: phone header shows only Contact; nothing scrolls sideways at 360 px.
- Prior art: above.
- Cost: none; the CSS got smaller.
- Boundaries: header and footer read only the content file and the theme.
- Risk: classes built from strings in scripts (`el.classList.add('x')`) must
  still be in `src/`, which they are.

## Sources
- Built CSS of this branch before and after the fix (2026-12-10).
- [Tailwind: detecting classes in source files](https://tailwindcss.com/docs/detecting-classes-in-source-files) (not opened from the session; behaviour confirmed by the build).
