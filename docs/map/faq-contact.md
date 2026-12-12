# FAQ and contact form

*Last updated: 2026-12-12, Builder-008 (T-07: `/privacy` now exists). Before: 2026-12-11, Builder-007 (T-06: first version).* Back to the [map](README.md).

## What it is
The last two ruled rows. **FAQ** is four questions that open and close (native
`<details>`). **Contact** is the email set very large, then a form with Name,
Email and "What do you need?", the Send line link, a message next to it and the
"How we use your details" link. It does not send anything yet: that is T-11.

## How it works
```mermaid
flowchart TD
  C[src/content/site.ts<br/>faq, contact.form] --> F[Faq.astro]
  C --> K[Contact.astro]
  K -->|data-invalid, data-not-connected| S[src/scripts/contact-form.ts]
  S --> L[src/lib/contact-check.ts<br/>name and email checks]
  S -->|aria-live message| M[next to Send]
  K -->|no JavaScript| A[browser checks required fields,<br/>action = mailto: address]
```

## Connects to
- [Sections](sections.md): both use `SectionRow`; Contact passes `last`, so no
  rule sits above the footer's own rule.
- [Header, footer, line link](header-footer.md): header "FAQ" and "Contact" now
  highlight; the footer's Contact and FAQ links and the hero's "Start a
  project" land on these rows. Send is the line link with `type="submit"`.
- [Not built yet](not-built-yet.md): T-07 builds `/privacy` (linked beside Send
  and in the footer); T-11 builds `/api/contact` and replaces the `mailto:`
  action and the "not connected" message.

## Rules that must not break
1. FAQ is native `<details>`, closed at the start, one `h3` per question
   inside its `<summary>`; the "+" is hidden from screen readers and only
   `transform` animates it (`tests/guarantees/faq-contact.test.mjs`).
2. Every field has a visible label; the message is `aria-live="polite"`.
3. The form works without JavaScript: `name` and `email` are `required`, and the
   action is the `mailto:` address until T-11.
4. The messages are in `DESIGN.md` §7 word for word; changing them needs the
   owner (D-0004).
5. Field names are `name`, `email`, `need`: T-11's endpoint reads these.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Empty name or bad email, JavaScript on | "Please add your name and a valid email." and focus moves to the first bad field | `contact-form.ts` |
| Valid form, JavaScript on | "The form is not connected yet. Please email us at hello@zenacel.com." Nothing is sent or cleared | `contact-form.ts` |
| JavaScript off | The browser checks name and email; a valid form opens the visitor's mail program | `Contact.astro` form attributes |
| 640 px or narrower | Name and Email stack; Send, message and privacy link wrap | `max-sm:grid-cols-1`, `flex-wrap` |
| The inbox changes (Q-0001) | Update `site.contact.email` and the `notConnected` sentence together, and DESIGN.md §7 | `site.ts`, `DESIGN.md` |
| `/privacy` | The link beside Send lands on the [privacy page](privacy-404.md) (T-07) | `src/pages/privacy.astro` |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-11 | Until T-11, a valid Send shows "The form is not connected yet. Please email us at hello@zenacel.com." | The owner chose it from three options; no visitor is lost | owner, this session |
| 2026-12-11 | The no-JavaScript fallback is a `mailto:` form action | Plan says "works without JavaScript"; the real endpoint does not exist until T-11 | BUILD_PLAN T-06 |
| 2026-12-11 | The messages travel in `data-invalid` / `data-not-connected` on the form | The script needs the words but nothing may be typed outside the content file | INS-0004 |
| 2026-12-11 | Fields keep the 1 px square focus outline as well as the underline turning ink | Rule 4: visible focus; the reference page removes the outline | CLAUDE.md rule 4 |
| 2026-12-11 | Email check: one @, text either side, a dot in the domain (stricter than the reference page's "contains @") | DESIGN.md says "valid email" | DESIGN.md §7 |
| 2026-12-11 | Spacing the reference gives in px (26/28 px form gaps, 860 px form, 56 px under the email, 6 px under it) are theme tokens | Rule 1 | reference page |

## Watch out (cost, speed, size)
The form script is about 1 KB; the page stays far under the 50 KB JavaScript budget.

## Code and detail
- `src/components/Faq.astro`, `Contact.astro`, `src/scripts/contact-form.ts`, `src/lib/contact-check.ts`
- `DESIGN.md` §6 "FAQ", "Contact", §7, §10 · INS-0009
