# Sections: What, Services, Why, Process

*Last updated: 2026-12-11, Builder-007 (T-06: `SectionRow` has a `last` option; FAQ and Contact use it). Before: 2026-12-10, Builder-005 (T-05: first version).* Back to the [map](README.md).

## What it is
The four ruled rows under the hero. Each row has its label (an `h2`) on the
left and one statement or list on the right, with a hairline rule below.
**What** is one lead paragraph. **Services** has four numbered rows.
**Why** has three large words, each with a white panel. **Process** has four
steps in columns. Everything comes from `src/content/site.ts`
(`DESIGN.md` §2, §5, §6, §7).

## How it works
```mermaid
flowchart LR
  C[src/content/site.ts<br/>what, services, why, process] --> W[What.astro]
  C --> S[Services.astro]
  C --> Y[Why.astro]
  C --> P[Process.astro]
  R[SectionRow.astro<br/>id, h2 label, rule] --> W & S & Y & P
  T[src/styles/theme.css<br/>grid-cols-row, -service, spacing] --> R & S & Y & P
  W & S & Y & P --> I[src/pages/index.astro<br/>inside the page container]
```

## Connects to
- [Hero](hero.md): the sections follow `<Hero />` in `index.astro`, inside
  one `max-w-page px-gutter` container (the rules span the content width,
  as on the reference page).
- [Header, footer, line link](header-footer.md): the header highlights
  Services and Process now that `#services` and `#process` exist.
- [FAQ and contact form](faq-contact.md) use `SectionRow` too; Contact passes
  `last`, which drops the bottom rule (the footer has its own).

## Rules that must not break
1. Sections in order What, Services, Why, Process; one `h2` each, naming its
   section (`aria-labelledby`); items are `h3`; headings never skip a level
   (`tests/guarantees/sections.test.mjs`).
2. Every item comes from the content file, in its order (same test).
3. Unstyled lists carry `role="list"`, or iPhone VoiceOver does not announce
   them as lists (same test, INS-0007).
4. No Work section until real projects exist (same test, `DESIGN.md` §9).

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| 960 px or narrower | Label above content; services put the sentence under the name; Why stacks word over panel; Process becomes 2 × 2 | Tailwind `max-md:` classes |
| 640 px or narrower | Process is one column with no vertical rules | `max-sm:` classes in `Process.astro` |
| Process at 2 × 2 | The third step loses its left rule (it starts a row); steps 3 and 4 get 34 px above | `Process.astro` |
| Screen readers in Why | The panel's repeated number is hidden (`aria-hidden`) | `Why.astro` |
| A longer word or sentence later | Columns use `minmax(0, …)`, so long text wraps instead of widening the page | theme `--grid-template-columns-*` |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-10 | Section labels and step titles use line height 1.3 (the reference inherits 1.6, a few px taller) | DESIGN.md §4 gives 1.3; DESIGN.md wins | DESIGN.md §4 |
| 2026-12-10 | Services and Process are `<ol>`, Why is `<ul>`, all with `role="list"` (the reference uses `div`s) | Screen readers announce "list, 4 items"; Safari needs the role | INS-0007 |
| 2026-12-10 | Process step text 16 px (`--text-step`) | DESIGN.md says 16–17 px in lists; the reference uses 16 px | reference page |
| 2026-12-10 | Gaps DESIGN.md does not give (30 px service rows, 22 px above a principle word, 26/34/28 px around steps, 28 px under a label at ≤ 960 px, lead max 30em) | Taken from the reference page; all are theme tokens | reference page |
| 2026-12-10 | Process borders per step with `max-md:` / `max-sm:` classes (the reference uses `:nth-child` CSS) | Media queries in `<style>` would need raw px, which Stylelint refuses | CLAUDE.md rule 1 |
| 2026-12-10 | Each section is named by its `h2` (`aria-labelledby`) | Screen-reader users can jump between sections by name | DESIGN.md §10 |

## Watch out (cost, speed, size)
- No JavaScript. The whole page now has 2 inline scripts (3.5 KB).
- Checked in Chromium at 1280, 768 and 360 px against `design/reference.html`:
  same widths, columns and step spacing.

## Code and detail
- `src/components/SectionRow.astro`, `What.astro`, `Services.astro`, `Why.astro`, `Process.astro`
- `tests/guarantees/sections.test.mjs`
- `DESIGN.md` §2, §4–§7 · INS-0007
