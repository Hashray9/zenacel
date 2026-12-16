# Header, footer and line link

*Last updated: 2026-12-16, Builder-015 (footer Contact column links "Start a project" while the email is hidden, D-0009). Before: 2026-12-12, Builder-008 (T-07: `/privacy` and the 404 page use the same header and footer). Before: 2026-12-11, Builder-007 (T-06: `#faq` and `#contact` exist; Send uses the line link as a submit button). Before: 2026-12-10, Builder-005 (T-05: `#services` and `#process` exist, so they highlight).* Back to the [map](README.md).

## What it is
The parts every page shares: the sticky header (logo, menu, current section
highlighted), the footer (contact and menu columns, outlined wordmark, legal
line with Privacy) and the line link, the site's only button style ("Start a
project", later "Send").

## How it works
```mermaid
flowchart LR
  A[design/assets/zenacel-logo.svg] -->|same paths, currentColor| M[src/assets/logo/mark.svg<br/>wordmark.svg]
  M -->|Astro SVG import| H[Header.astro]
  M --> F[Footer.astro]
  C[src/content/site.ts<br/>nav, footer, a11y] --> H
  C --> F
  L[lib/links.ts<br/>sectionHref] --> H
  L --> F
  H --> B[BaseLayout.astro<br/>header, main, footer]
  F --> B
  S[scripts/nav-current.ts<br/>IntersectionObserver] -->|data-current, aria-current| H
  LL[LineLink.astro] --> P[pages]
```

## Connects to
- [Foundation](foundation.md): theme tokens, content file, `BaseLayout.astro`.
- [Sections](sections.md): `#services` and `#process` exist since T-05 and
  highlight; `#faq` and `#contact` arrive with T-06; nothing to change in the header.
- T-06 uses `<LineLink type="submit" label={site.contact.form.send} />`.
- T-07 (`/privacy`, 404): the header and footer links already point back to
  the home page there (`/#services`).

## Rules that must not break
1. The logo pieces keep the design file's exact paths and `currentColor`
   (`tests/guarantees/logo-geometry.test.mjs`).
2. Every page has one header (home link + content-file nav) and one footer
   (two headings, Privacy link), and no LinkedIn link
   (`tests/guarantees/header-footer.test.mjs`, D-0007).
3. Only transform, opacity, stroke-dashoffset animate: the line link grows
   with `transform: scaleX`, hover colours change instantly
   (`tests/guarantees/motion-and-js-budget.test.mjs`, rule 3).
4. Tailwind reads class names from `src/` only
   (`tests/guarantees/built-css.test.mjs`).

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| A nav target section does not exist yet | Skipped; nothing is highlighted | `nav-current.ts` |
| At the very top (hero) | No nav link highlighted (as in the reference); the logo link `#top` lands on the hero section | `nav-current.ts`, `Hero.astro` |
| No IntersectionObserver (very old browser) or no JavaScript | Links work; no highlight | `nav-current.ts` |
| 640 px or narrower | Header shows only "Contact"; footer columns stack | `Header.astro`, `Footer.astro` |
| On `/privacy` or the 404 page | Section links become `/#services` etc. | `lib/links.ts` (unit test) |
| Reduced motion | The line link jumps to full length on hover, no glide | `LineLink.astro` |
| "→" arrow | Not in the Inter files (no subset has it): shown in the system font, as on the reference page | INS-0003, INS-0005 |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-10 | Two logo SVGs in `src/assets/logo/` instead of importing `design/assets/zenacel-logo.svg` whole | The design file is the full lock-up (with "TECHNOLOGIES" in another font and a fixed colour); the header and footer need mark and wordmark separately in `currentColor`. A test keeps the paths identical | reference page symbols `#mk`, `#wm` |
| 2026-12-10 | Line link grows with `transform: scaleX(0.7308 → 1)` on a 260 px line | Rule 3 forbids animating width | CLAUDE.md rule 3 |
| 2026-12-10 | Hover colour changes are instant (the reference fades them over 0.2 s) | Rule 3 | CLAUDE.md rule 3 |
| 2026-12-10 | Footer headings are `h2` (the reference uses `h3`) | The footer is not inside a section; `h3` would skip a level | DESIGN.md §10 |
| 2026-12-10 | Footer email links to `#contact`, not `mailto:` | The address is a placeholder until Q-0001 | reference page, DESIGN.md §9 |
| 2026-12-10 | Footer heading uses the body line height (1.6) | Matches the reference page's measurements exactly | reference page |
| 2026-12-10 | Header nav highlight uses `data-current` + `aria-current="true"` | Colour from theme classes; screen readers hear the current item | DESIGN.md §10 |
| 2026-12-10 | The header's "logo" link goes to `#top` (home) or `/#top` (other pages) | Scrolls to the top without reloading, as in the reference | `lib/links.ts` |
| 2026-12-16 | Footer Contact column shows "Start a project" (to `#contact`) instead of the email while it is hidden | No mailbox at zenacel.com yet | D-0009 |

## Watch out (cost, speed, size)
- JavaScript: one 565-byte inline script (budget 50 KB, tested).
- The header is 77 px tall (76 px plus its 1 px rule), like the reference.

## Code and detail
- `src/components/Header.astro`, `Footer.astro`, `LineLink.astro`
- `src/scripts/nav-current.ts`, `src/lib/links.ts`, `src/assets/logo/`
- `DESIGN.md` §5, §6 · D-0007 · INS-0003, INS-0005
