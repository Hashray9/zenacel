---
id: INS-0004
title: How the copy and style guards work, and the one gap left (classes that do nothing)
author: Builder-002
date: 2026-12-09
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd
related: D-0004, D-0007, T-02, P-0001
---

## Finding
1. **Every word lives in `src/content/site.ts`.** A test reads every built
   page (`dist/client/**/*.html`) and fails on any text node, `aria-label`,
   `alt`, `title`, `placeholder`, button value or meta description that is
   not exactly one string of that file. So components must render each
   string as its own text node: write `{label} <span aria-hidden="true">{site.arrow}</span>`,
   not `` `${label} →` `` and not a sentence split by `<br>`.
2. **Every content string must appear word for word in `DESIGN.md`** (or, for
   labels DESIGN.md does not spell out, `design/reference.html`). A copy
   change therefore starts in DESIGN.md, which needs the owner (D-0004).
3. The form's "not connected yet" message for T-06 is **not** in DESIGN.md
   or the reference page (the reference says "This is a design preview, so
   nothing was sent"). T-06 must get the owner's wording, add it to
   DESIGN.md, then to the content file.
4. **Three layers refuse raw design values:** the project rules (regex:
   hex/rgb colours and `py-[130px]` in `src/`), Stylelint (raw units,
   colours, gradients, radii, shadows in `<style>` blocks, inline `style`
   attributes and `.css` files), and the theme itself (Tailwind's default
   scales are removed, so `text-xl` or `rounded-lg` produce nothing).
   `tests/guarantees/style-guards.test.mjs` checks the first two still work.
5. **Gap:** a class that produces nothing (a typo, or a removed default like
   `shadow-lg`) is not reported anywhere. Proposal P-0001.
6. Node 22.23 runs the `.ts` content file directly in tests (type
   stripping), so the tests need no TypeScript tooling.

## What already exists (by name)
- **Stylelint** (<https://stylelint.io>, MIT, very mature) with
  **postcss-html** (MIT) for `.astro` files: adopted, core rules only.
- **stylelint-declaration-strict-value** 1.13.0 (MIT, Stylelint 16–18):
  forces variables for chosen properties. Our core-rule set does the same
  job for this site; copy the idea, avoid the extra plugin for now.
- **eslint-plugin-better-tailwindcss** 4.12.0 (MIT, Tailwind v4): flags
  unknown classes; fills gap 5. Proposed (P-0001), not built.
- **eslint-plugin-tailwindcss** 4.4.0 (MIT): its `no-arbitrary-value`
  duplicates our regex rule. Avoid.
- **Astro content collections**: built for many entries (a blog); one typed
  file is simpler for one page. Avoid for now.
- **parse5** (MIT, the parser inside jsdom): used by the page-text test.

## Why it matters for us
T-03 to T-07 must follow point 1 when writing components; T-06 must follow
point 3.

## Questions I asked myself
- Correctness: can a test pass while the page is wrong? A stray word,
  colour, size or radius now fails; an unknown class does not (P-0001).
- User reality: none (no visible change).
- Prior art: above.
- Cost: free; `npm test` about 1 second longer.
- Boundaries: tests read the build output, so they run after `astro build`.
- Risk: a future label not in DESIGN.md blocks a PR until the owner adds it
  (intended, D-0004).

## Sources
- npm registry, 2026-12-09 (versions and licences above).
- [stylelint-declaration-strict-value on npm](https://npmjs.com/package/stylelint-declaration-strict-value)
- [eslint-plugin-tailwindcss on npm](https://npmjs.com/eslint-plugin-tailwindcss)
- Deliberate failures run in the session: `py-[130px]`, `#ff0000` in a
  `<style>`, stray text, `rounded-lg`, a changed word: each fails `npm test`.
