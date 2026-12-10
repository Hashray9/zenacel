---
id: P-0001
title: Add a check that flags Tailwind classes that do nothing (typos and removed defaults)
author: Builder-002
date: 2026-12-09
status: implemented
decided: 2026-12-10
decision_quote: "approve P-0001. one more thing, where is preview link"
session: https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd
---

## Suggestion
Add `eslint-plugin-better-tailwindcss` with only its "unknown class" rule,
run by `npm test`. It reads `src/styles/theme.css` and reports any class in a
component that Tailwind cannot turn into CSS.

## Why
T-02 removed Tailwind's default colours, sizes, radii and shadows from the
theme, so a class like `text-red-500`, `shadow-lg` or a typo such as
`text-hreo` now produces **no CSS at all**, silently. Today nothing reports
it: the page just looks slightly wrong, and someone has to spot it on a
phone. The check would catch it before the PR is reviewed (INS-0004).

## Cost
Free (MIT). Adds ESLint and the plugin as development tools only; nothing
reaches visitors. About 1 to 3 seconds more per `npm test`. One small build
task (a protected-file change: `package.json`, `scripts/project.config.mjs`).

## Risk
Low. Classes Astro adds itself or classes used only by scripts may need an
allow-list entry. Easy to remove.

## Alternatives
- **Do nothing:** rely on the review and the Playwright screenshots of T-08.
  Cheaper, but a missing style is easy to miss in a screenshot.
- **`eslint-plugin-tailwindcss` 4.x** (MIT, Tailwind v4 only): similar, but
  its arbitrary-value rule duplicates ours and its unknown-class support is
  less complete.
- **Our own script** comparing classes with Tailwind's output: more code to
  keep up.

## Sources
- npm registry, 2026-12-09: `eslint-plugin-better-tailwindcss` 4.12.0
  (MIT, peer `tailwindcss ^4.1.17`, ESLint 7–10 or oxlint),
  `eslint-plugin-tailwindcss` 4.4.0 (MIT, Tailwind ^4).
- <https://github.com/schoero/eslint-plugin-better-tailwindcss> (not opened
  from the session; rule name to confirm when building).
