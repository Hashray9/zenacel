# FAQ and contact form

*Last updated: 2026-12-16, Builder-017 (phone box: digits only, up to the country's length). Before: 2026-12-16, Builder-016 (required phone with country code and flag, D-0010). Before: 2026-12-16, Builder-015 (D-0009: email hidden; form connected by the owner). Before: 2026-12-15, Builder-014 (T-11: sending through Turnstile and /api/contact; inbox not set yet; messages approved, Q-0003).* Back to the [map](README.md).

## What it is
The last two ruled rows. **FAQ** is four questions that open and close (native
`<details>`). **Contact** is the email set very large, then a form with Name,
Email and "What do you need?", the Send line link, a message next to it and the
"How we use your details" link. Since T-11 it sends through `/api/contact`
(Turnstile spam check, Resend email) to the owner's inbox, connected on
2026-12-16. **The email address is hidden** (D-0009, `showEmail: false`):
the form is the only way to reach Zenacel until mail for zenacel.com exists.

## How it works
```mermaid
flowchart TD
  C[src/content/site.ts<br/>faq, contact.form] --> F[Faq.astro]
  C --> K[Contact.astro]
  K -->|data-invalid, data-not-connected| S[src/scripts/contact-form.ts]
  S --> L[src/lib/contact-check.ts<br/>name and email checks]
  S -->|aria-live message| M[next to Send]
  K -->|no JavaScript| A[browser checks required fields,<br/>action = mailto: address]
  K -->|data-sitekey, data-endpoint<br/>only when TURNSTILE_SITE_KEY at build| S
  S -->|first focus| T[src/scripts/turnstile.ts<br/>loads challenges.cloudflare.com]
  S -->|POST JSON name, email, need, token| API[src/pages/api/contact.ts<br/>runs per request on Cloudflare]
  API --> CS[src/lib/contact-send.ts]
  CS -->|siteverify| TV[Turnstile]
  CS -->|send| RS[Resend] --> IN[inbox CONTACT_TO<br/>Q-0001, not set yet]
  CS -->|keys or inbox missing| NC[503 not-configured<br/>page: not connected yet]
```

## Connects to
- [Sections](sections.md): both use `SectionRow`; Contact passes `last`, so no
  rule sits above the footer's own rule.
- [Header, footer, line link](header-footer.md): header "FAQ" and "Contact" now
  highlight; the footer's Contact and FAQ links and the hero's "Start a
  project" land on these rows. Send is the line link with `type="submit"`.
- [Privacy and 404](privacy-404.md): "Who sees it" names Turnstile and Resend;
  change it if the services change.
- [Foundation](foundation.md): `/api/contact` makes the build a server build
  (the deploy config moved to `dist/server/wrangler.json`); the keys are
  declared in `astro.config.mjs` `env.schema`.

## Rules that must not break
1. FAQ is native `<details>`, closed at the start, one `h3` per question
   inside its `<summary>`; the "+" is hidden from screen readers and only
   `transform` animates it (`tests/guarantees/faq-contact.test.mjs`).
2. Every field has a visible label; the message is `aria-live="polite"`.
3. Without JavaScript: `name` and `email` are `required`; while the email is
   shown the action is the `mailto:` address, while hidden it is
   `/api/contact` and the form says JavaScript is needed (D-0009).
9. While `showEmail` is false no page shows or links the address
   (`tests/guarantees/hidden-email.test.mjs`).
4. The messages are in `DESIGN.md` §7 word for word; changing them needs the
   owner (D-0004).
5. Field names are `name`, `email`, `phone`, `country`, `need`: `/api/contact`
   reads these.
10. The phone is required and must fit the chosen country (`phoneDigits` in
    `src/lib/contact-check.ts`, the same on the page and the server; India
    10 digits). The country list, lengths, flags and DESIGN.md §12 come from
    `npm run countries`; never edit `src/content/countries.ts` by hand (D-0010).
6. `/api/contact` takes only `POST`, only from the site's own pages (Origin),
   only JSON up to 16 KB; fields have length limits; nothing is called and
   nothing is sent while any key or the inbox is missing
   (`tests/unit/contact-send.test.mjs`, `tests/guarantees/browser/contact.spec.mjs`).
7. Keys and the inbox live only in Cloudflare (Secrets; the site key as a
   build variable). Names in `.env.example`.
8. The outside spam-check script loads only after the visitor focuses the
   form, never with the page.

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Empty name or bad email, JavaScript on | "Please add your name and a valid email." and focus moves to the first bad field | `contact-form.ts` |
| Valid form, no site key in the build | "The form is not connected yet. Please try again in a few days." Nothing is sent or cleared | `contact-form.ts` |
| Valid form, site key but server keys or inbox missing | The server answers `not-configured`; the page shows the same "not connected yet" | `contact-send.ts` |
| Phone does not fit the country | "Please add a valid phone number for the country you chose." and focus moves to the number; nothing is sent | `contact-form.ts`, `contact-check.ts` |
| Letters, signs or too many digits typed or pasted | Removed at once; the box keeps digits only, up to the country's longest length (India 10) | `typedPhone`, `contact-form.ts` |
| A pasted "+91 90000 00000" or "090000 00000" | Kept as 9000000000; the owner's email shows "+91 9000000000" | `typedPhone`, `phoneLine` |
| The country changes after typing | The number is cut to the new country's length | `contact-form.ts` |
| Another country chosen | The flag changes (`/flags/<iso>.svg`); its own lengths apply | `contact-form.ts` |
| Sent | "Thank you. Your message has been sent, and we will reply by email." and the form clears | `contact-form.ts` (approved, Q-0003) |
| Spam check fails, Resend refuses, network down | "Your message could not be sent. Please try again in a few minutes."; what was typed stays | `contact-form.ts`, `contact-send.ts` |
| Send tapped twice | Ignored while sending (`aria-busy`) | `contact-form.ts` |
| A program posts from another site | 403 `wrong-origin` | `api/contact.ts` |
| PR previews with the keys saved | The form sends real email (same Worker secrets); useful for the owner's own test | `TURNSTILE_SETUP.md` |
| JavaScript off, email shown | The browser checks name and email; a valid form opens the visitor's mail program | `Contact.astro` form attributes |
| JavaScript off, email hidden (now) | The message area says "Sending this form needs JavaScript turned on in your browser."; a plain post to `/api/contact` is sent back to `/#contact` (303), nothing sent | `Contact.astro`, `api/contact.ts` |
| 640 px or narrower | Name and Email stack; Send, message and privacy link wrap | `max-sm:grid-cols-1`, `flex-wrap` |
| The inbox is chosen (Q-0001) | Save `CONTACT_TO` in Cloudflare; if the shown address changes, update `site.contact.email` and the sentences that name it, and DESIGN.md §7 | `RESEND_SETUP.md` step 5 |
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
| 2026-12-15 | Built sending without an inbox; `CONTACT_TO` is a Cloudflare secret saved later | Owner: "for now do not link inbox, i will set it up later on" | owner, this session |
| 2026-12-15 | No email SDK: `fetch` to Resend's and Turnstile's APIs from a pure, injected function | No new dependency; unit tests use a fake fetch (rule 8) | INS-0016 |
| 2026-12-15 | Keep the `mailto:` action as the no-JavaScript fallback | Turnstile needs JavaScript; without it the visitor's mail app still works | T-06 rule 3 |
| 2026-12-15 | Turnstile loads on first focus of the form, `interaction-only` | Readers load nothing from outside; Lighthouse and the "no outside script" guarantee stay as they were | INS-0016 |
| 2026-12-15 | New form messages and the "Who sees it" sentence are drafts | Copy needs the owner | Q-0003, Q-0002 |
| 2026-12-15 | Owner approved the three form messages and the "Who sees it" sentence | Owner's answers in this session | Q-0003, Q-0002 |
| 2026-12-16 | Email hidden everywhere; messages, privacy rows and footer point to the form instead (`showEmail` switch keeps the address in `site.ts` for later) | Owner: "hide contact email as of now, i set mx later on" | D-0009 |
| 2026-12-16 | Phone field: required, all countries with India first, small colour flag | Owner's request and answers | D-0010 |
| 2026-12-16 | Lengths = mobile + landline lengths from libphonenumber (max data), prepared ahead into each option; no phone library sent to visitors or run on the server | India would otherwise allow 8 to 13 digits; keeps the page under the JS budget | D-0010 |
| 2026-12-16 | Native `<select>` with text labels, flag as a separate image | Accessible and light; flag emoji do not show on Windows | D-0010 |
| 2026-12-16 | Phone box keeps digits only and stops at the country's longest length; home prefix dropped only where no real number starts with it (0, or 1 in +1 countries) | Owner: no letters, no endless digits | D-0010 update |
| 2026-12-16 | No `maxlength` attribute; the script enforces the length | `maxlength` would cut a pasted "+91 …" before cleaning | D-0010 update |

## Watch out (cost, speed, size)
The form and Turnstile loader are a few KB; the 243 country options add about 20 KB of HTML; one flag image (usually 1 to 5 KB) loads at a time; the page stays far under the 50 KB budget. Turnstile's own script (from Cloudflare) loads only for people who start filling the form. Resend free: 100 emails a day, 3,000 a month.

## Code and detail
- `src/components/Faq.astro`, `Contact.astro`, `src/scripts/contact-form.ts`, `src/scripts/turnstile.ts`, `src/lib/contact-check.ts`, `src/lib/contact-send.ts`, `src/pages/api/contact.ts`
- `docs/product/TURNSTILE_SETUP.md`, `RESEND_SETUP.md`, `.env.example` · INS-0016 · Q-0001, Q-0003
- `DESIGN.md` §6 "FAQ", "Contact", §7, §10 · INS-0009
