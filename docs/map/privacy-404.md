# Privacy and 404 pages

*Last updated: 2026-12-16, Builder-016 ("What we collect" names the phone number, D-0010). Before: 2026-12-16, Builder-015 ("Your rights" and "Contact" point to the contact form; email hidden, D-0009). Before: 2026-12-15, Builder-014 (T-11: "Who sees it" names Turnstile and Resend; owner approved the privacy text, Q-0002). Before: 2026-12-15, Builder-013 (T-12: "Visitor counts" row).* Back to the [map](README.md).

## What it is
Two extra pages in the home page's style. **/privacy** is a plain-English
notice (India's DPDP Act, D-0002): a big "Privacy" heading, then one ruled row
per topic: what we collect, why, who sees it, how long we keep it, visitor
counts, your rights, contact. The **404 page** says the page was not found and links home.
The privacy words were **approved by the owner** on 2026-12-15 (Q-0002),
including keeping messages for 12 months.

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
  W[wrangler.jsonc<br/>not_found_handling: 404-page] -->|adapter copies it| G[dist/client/wrangler.json]
  D2 --> H[Cloudflare answers unknown<br/>addresses with it, status 404]
  G --> H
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
5. `wrangler.jsonc` keeps `"assets": { "not_found_handling": "404-page" }`
   and the built config keeps it (`tests/guarantees/cloudflare-404.test.mjs`).
   Never switch it to `single-page-application`: every wrong address would
   answer 200 with the home page.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Someone opens an unknown address (page or file) | Cloudflare answers **404 with our page** (checked with `wrangler dev`: `/nope`, `/a/b/c.png`) | `wrangler.jsonc`, P-0002, INS-0011 |
| `/privacy` without the final slash | Cloudflare redirects (307) to `/privacy/`, which answers 200. Default `html_handling` (`auto-trailing-slash`); was already so before T-14 | INS-0011 |
| Someone opens `/404` itself | Answers 200 with the not-found page; it says `noindex` and is not in the sitemap (T-09) | INS-0011, [search-sharing](search-sharing.md) |
| Header links on these pages | Point to `/#services` etc., so they land on the home page | `lib/links.ts` |
| Retention period changes | Edit the "How long" sentence in `site.ts` and `DESIGN.md` §7 together | Q-0002 |
| Spam check / email service | "Who sees it" names Cloudflare Turnstile and Resend (approved, Q-0002) | T-11, INS-0016 |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-12 | Privacy and 404 words written as a draft in DESIGN.md §7 and marked for the owner | Copy changes need the owner; the plan says the owner reads the text | D-0004, BUILD_PLAN T-07 |
| 2026-12-12 | Retention default: 12 months after the last message | The Act sets no number; owner asked in Q-0002 | Q-0002 |
| 2026-12-12 | No cookies or analytics wording yet | Nothing sets them today; T-12 adds a sentence if needed | BUILD_PLAN T-12 |
| 2026-12-15 | Row "Visitor counts" added before "Your rights" (draft, Q-0002): Cloudflare Web Analytics, no cookies, totals only | T-12 asks for the mention | [visitor-stats](visitor-stats.md), INS-0015 |
| 2026-12-12 | Privacy page names no providers (says "a spam check and an email service") | They are chosen in T-11; naming them now could be false | D-0006 |
| 2026-12-12 | Did not edit `wrangler.jsonc`; proposed P-0002 | Protected file | CLAUDE.md "Never" |
| 2026-12-12 | DPDP Rule 3 text could not be opened (host blocked); page follows the Act's notice themes | Network allow-list | INS-0010 |
| 2026-12-14 | Guarantee reads `wrangler.jsonc` with TypeScript's JSONC reader (a direct dev dependency), not the `jsonc-parser` package (only there through other packages) | A package we do not list could vanish on an update | T-14, INS-0011 |
| 2026-12-14 | Left `html_handling` at its default (trailing-slash redirect) | Not in the task; T-09 picks the canonical address form | INS-0011 |
| 2026-12-15 | Owner approved the whole privacy page, 12 months included; the 404 words stay a draft (not asked) | Owner's answer in this session | Q-0002 |
| 2026-12-16 | "Your rights" and "Contact" say to use the contact form; the Contact row links to `/#contact` instead of the email | Email hidden on the owner's request | D-0009 |
| 2026-12-16 | "What we collect" adds "your phone number" | The form now asks for it | D-0010 |

## Watch out (cost, speed, size)
No JavaScript on these pages beyond the header's.

## Code and detail
- `src/pages/privacy.astro`, `src/pages/404.astro`, `src/components/PageTitle.astro`
- `wrangler.jsonc`, `tests/guarantees/cloudflare-404.test.mjs`
- `DESIGN.md` §7 "Privacy page", "404 page" · INS-0010, INS-0011, Q-0002, P-0002
