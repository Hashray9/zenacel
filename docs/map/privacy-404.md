# Privacy and 404 pages

*Last updated: 2026-12-12, Builder-008 (T-07: first version).* Back to the [map](README.md).

## What it is
Two extra pages in the home page's style. **/privacy** is a plain-English
notice (India's DPDP Act, D-0002): a big "Privacy" heading, then one ruled row
per topic: what we collect, why, who sees it, how long we keep it, your
rights, contact. The **404 page** says the page was not found and links home.
The privacy words are a **draft the owner reads** (Q-0002).

## How it works
```mermaid
flowchart LR
  C[src/content/site.ts<br/>privacy, notFound] --> P[src/pages/privacy.astro]
  C --> N[src/pages/404.astro]
  T[PageTitle.astro<br/>the only h1] --> P & N
  R[SectionRow.astro] --> P
  B[BaseLayout: header + footer] --> P & N
  P --> D1[dist/client/privacy/index.html]
  N --> D2[dist/client/404.html]
  D2 -->|only with not_found_handling<br/>404-page, P-0002| H[Cloudflare answers unknown<br/>addresses with it]
```

## Connects to
- [Header, footer, line link](header-footer.md): both pages use the same header
  and footer; section links become `/#services` etc. (`lib/links.ts`); the
  footer's Privacy link now lands here.
- [FAQ and contact form](faq-contact.md): the "How we use your details" link
  beside Send goes to `/privacy`. The privacy text says what the form
  collects; if the form's fields or sending change (T-11), change the text.
- [Sections](sections.md): privacy rows use `SectionRow` (with `last`).

## Rules that must not break
1. One `h1` per page (`PageTitle`); each topic is a `section` named by its `h2`.
2. Every word is in `site.ts` and in `DESIGN.md` §7 word for word; changing a
   privacy sentence needs the owner (D-0004) and must stay true to how the
   business works (`tests/guarantees/privacy-404.test.mjs`).
3. The privacy page must cover: what is collected, why, how long, how to
   delete or withdraw, whom to complain to, who to write to (same test).
4. Privacy and 404 get their own `<title>` from the content file.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Someone opens an unknown address | Cloudflare's default is an **empty 404**; our page shows only after P-0002 (one line in `wrangler.jsonc`, protected) | P-0002, INS-0010 |
| Header links on these pages | Point to `/#services` etc., so they land on the home page | `lib/links.ts` |
| Retention period changes | Edit the "How long" sentence in `site.ts` and `DESIGN.md` §7 together | Q-0002 |
| Spam check / email service named later | T-11 updates "Who sees it" with the real providers | INS-0010 |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-12 | Privacy and 404 words written as a draft in DESIGN.md §7 and marked for the owner | Copy changes need the owner; the plan says the owner reads the text | D-0004, BUILD_PLAN T-07 |
| 2026-12-12 | Retention default: 12 months after the last message | The Act sets no number; owner asked in Q-0002 | Q-0002 |
| 2026-12-12 | No cookies or analytics wording yet | Nothing sets them today; T-12 adds a sentence if needed | BUILD_PLAN T-12 |
| 2026-12-12 | Privacy page names no providers (says "a spam check and an email service") | They are chosen in T-11; naming them now could be false | D-0006 |
| 2026-12-12 | Did not edit `wrangler.jsonc`; proposed P-0002 | Protected file | CLAUDE.md "Never" |
| 2026-12-12 | DPDP Rule 3 text could not be opened (host blocked); page follows the Act's notice themes | Network allow-list | INS-0010 |

## Watch out (cost, speed, size)
No JavaScript on these pages beyond the header's.

## Code and detail
- `src/pages/privacy.astro`, `src/pages/404.astro`, `src/components/PageTitle.astro`
- `DESIGN.md` §7 "Privacy page", "404 page" · INS-0010, Q-0002, P-0002
