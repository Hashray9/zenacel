---
id: INS-0007
title: Every section is a SectionRow; unstyled lists need role="list" for iPhone VoiceOver
author: Builder-005
date: 2026-12-10
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8
related: T-05, T-06, T-07
---

## Finding
1. **Build new sections with `SectionRow.astro`** (`id`, `label`, content in
   the slot). It gives the `h2`, `aria-labelledby`, the 1fr/4fr grid, the
   padding, the rule, and the single column at 960 px or narrower. T-06
   (FAQ, Contact) and T-07 (privacy page rows) should use it.
2. **Safari drops list semantics when `list-style: none`**, and Tailwind's
   base styles remove list styles everywhere. WebKit's stated position is to
   add `role="list"`. A bug filed in December 2025 says iOS VoiceOver still
   reads such lists as plain text. A guarantee test now checks the role on
   the section lists.
3. **Responsive borders without raw media queries:** Stylelint refuses `px`
   in `<style>` media queries, so per-item `max-md:` / `max-sm:` classes
   (chosen by index in the template) replace `:nth-child` rules.
4. **The reference page and DESIGN.md disagree on heading line heights**
   (1.6 inherited vs 1.3). DESIGN.md wins, so headings are a few px shorter
   than on the reference.

## What already exists (by name)
- **WebKit's list heuristic** ([Scott O'Hara, "lists and Safari"](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html);
  [WebKit bug 304137](https://bugs.webkit.org/show_bug.cgi?id=304137)):
  the reason for point 2. Adopt `role="list"`.
- **Hiding `::marker` instead of `list-style: none`**: an alternative
  workaround. Avoid for now: Tailwind's base styles already set
  `list-style: none`.
- **CSS subgrid** (Baseline 2023): could line up columns across rows. Not
  needed: every row has the same fixed column template.

## Why it matters for us
T-06's FAQ (`<details>` rows) and T-07's privacy rows follow points 1 and 2.

## Questions I asked myself
- Correctness: do the rows match DESIGN.md? Order, headings, items and
  counts are tested on the built page, and deliberate breaks fail.
- User reality: at 360 px nothing scrolls sideways; Process is one column.
- Prior art: above.
- Cost: no JavaScript, a few theme tokens.
- Boundaries: words only from `site.ts`; values only from the theme.
- Risk: a future section that forgets `SectionRow` loses its `h2` naming;
  the heading-level test catches a skipped level.

## Sources
- Chromium measurements of this branch against `design/reference.html`
  at 1280, 768 and 360 px (2026-12-10).
- Search results on Safari list semantics (2026-12-10; pages not opened):
  [WebKit bug 304137](https://bugs.webkit.org/show_bug.cgi?id=304137),
  [WebKit bug 170179](https://bugs.webkit.org/show_bug.cgi?id=170179),
  [Scott O'Hara](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html).
