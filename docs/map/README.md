# The map

**Read this before changing anything.** One page per part of the product,
showing how things stand **today**: what connects to what, the rules that must
not break, edge cases and how they are handled, and the decisions sessions
made while building. Details stay where they are (spec, insights, decisions);
the map points to them, so you read only what you need.

- **Insights are a diary** (by date). **The map is an atlas** (by part, current
  state). When they disagree, the newer source wins and the map is corrected
  in the same PR.

## The whole product on one screen
*Planned (D-0006). Built so far: the foundation and guards (T-01, T-02), header, footer and line link (T-03), hero (T-04), What, Services, Why, Process (T-05), FAQ and contact form (T-06), privacy and 404 pages (T-07), Cloudflare serving the 404 page (T-14), browser, accessibility and speed checks (T-08), search and sharing (T-09), the domain guide (T-10), visitor stats (T-12), contact form sending (T-11; keys and inbox saved by the owner later).*
```mermaid
flowchart LR
  V[Visitor's browser] -->|static pages| CF[Cloudflare hosting<br/>zenacel.com]
  CF --> P[One page: hero, what, services,<br/>why, process, FAQ, contact]
  CF --> PR[/privacy, 404/]
  V -->|contact form POST| API[/api/contact/]
  API --> T[Turnstile<br/>spam check]
  API --> R[Resend] --> I[Owner's inbox<br/>Q-0001]
```

## Pages
| Page | Covers | Main code |
| --- | --- | --- |
| (one page per part, from `_PAGE_TEMPLATE.md`, as parts are built) | | |
| [Foundation](foundation.md) | build, theme tokens, fonts, Cloudflare hosting, content file, copy, style and unknown-class guards | `astro.config.mjs`, `src/styles/theme.css`, `src/layouts/BaseLayout.astro` |
| [Header, footer, line link](header-footer.md) | sticky header with current-section highlight, footer, the only button style | `src/components/Header.astro`, `Footer.astro`, `LineLink.astro` |
| [Hero](hero.md) | intro, headline, logo drawing (SVG + CSS), dot grid canvas | `src/components/Hero.astro`, `src/lib/hero-mark.ts`, `src/scripts/dot-grid.ts` |
| [Sections](sections.md) | What, Services, Why, Process as ruled rows | `src/components/SectionRow.astro`, `What.astro`, `Services.astro`, `Why.astro`, `Process.astro` |
| [FAQ and contact form](faq-contact.md) | FAQ rows and the contact form; `/api/contact` sends through Turnstile and Resend to the owner's inbox; email hidden (D-0009) | `src/components/Faq.astro`, `Contact.astro`, `src/scripts/contact-form.ts`, `src/pages/api/contact.ts` |
| [Privacy and 404](privacy-404.md) | the /privacy notice and the not-found page | `src/pages/privacy.astro`, `404.astro`, `src/components/PageTitle.astro` |
| [Quality checks](quality-checks.md) | real-browser checks at 360 / 768 / 1280 px, axe, focus, screenshots, Lighthouse budgets | `playwright.config.mjs`, `tests/guarantees/browser/`, `lighthouserc.json` |
| [Search and sharing](search-sharing.md) | canonical addresses, share tags, sitemap, robots.txt, icons, share image | `src/layouts/BaseLayout.astro`, `design/make-images.mjs`, `public/` |
| [Visitor stats](visitor-stats.md) | Cloudflare Web Analytics on the live site only, no cookies | `src/lib/analytics.ts`, `src/layouts/BaseLayout.astro` |
| [Not built yet](not-built-yet.md) | what is planned, paused or missing, and where each piece will plug in | none |

## Things that break the product if forgotten
1. **`DESIGN.md` is the source of truth** for look, copy and motion; copy
   changes need the owner (D-0004, D-0007).
2. **No hard-coded design values**: colours and sizes only from
   `src/styles/theme.css` (owner's rule; `npm test` checks it).
3. **No real personal data in the repo**, and no keys in browser code; the
   contact form is the only place personal data passes through (D-0002).
4. **Never mention Zenacel's own products or hardware** on the site
   (`DESIGN.md` §1).

## Keeping the map true (every session)
- If your work changes a flow, a connection or an edge case, or you decide
  something the plan did not say, update the right page in the same PR, with a
  row under "Decisions made while building" (reason and source).
- If you find the map wrong, fix it and say so in the PR body.
- Keep pages short: summarise in a line and link to the detail. Diagrams are
  Mermaid (text that GitHub draws as pictures).
- Change the page's `*Last updated:*` line and keep the old text after `Before:`
  (at most three `Before:` entries; drop the oldest, git has the rest).

## Why this shape
Borrowed: matklad's ARCHITECTURE.md (a short codemap,
<https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html>), the C4 model's
zoom levels (<https://c4model.com>), Mermaid (<https://mermaid.js.org>) and
decision records (`docs/decisions/`).
