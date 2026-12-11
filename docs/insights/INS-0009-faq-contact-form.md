---
id: INS-0009
title: FAQ and contact form: what T-07 and T-11 must know
author: Builder-007
date: 2026-12-11
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e
related: T-06, T-07, T-11, Q-0001, INS-0004, INS-0008
---

## Finding
1. **The form does not send.** Valid input shows the owner's wording ("The
   form is not connected yet. Please email us at hello@zenacel.com."). It is
   in DESIGN.md §7 and `site.contact.form.notConnected`. It contains the
   email address as plain text, so when Q-0001 changes the address, change
   `site.contact.email`, this sentence and DESIGN.md §7 together.
2. **T-11 swaps three things**: the `<form action>` (now `mailto:`, the
   no-JavaScript fallback) becomes `/api/contact`; `contact-form.ts` posts
   with `fetch` and shows a "sent" or "could not send" message (new copy, so
   the owner chooses it first); the Turnstile widget goes inside the form.
   Field names `name`, `email`, `need` are fixed by a guarantee test.
3. **`SectionRow` has `last`** (no bottom rule). T-07's pages can use it.
4. **The words the script needs ride on `data-` attributes** of the form,
   filled from the content file, so the copy guard still holds.
5. **`/privacy` does not exist until T-07**; the link beside Send and the
   footer's link go to the 404 until then.
6. **An FAQ question is an `h3` inside `<summary>`**, as HTML allows. Some
   screen readers read the summary as a button and drop the heading; if the
   owner's accessibility test finds this, the fix is a button-based
   accordion (more script), because native `<details>` cannot hold the `h3`
   outside its summary.
7. Playwright from the cloud container needs `createRequire` to load
   (`require('playwright')`); a plain ES `import` from another folder fails.

## What already exists (by name)
- **Native `<details>`** (HTML standard): free, no script, keyboard and
  screen-reader support built in. Adopted.
- **Formspree / Web3Forms / Basin** (hosted form services, free tiers):
  would send mail without our own endpoint. Avoid: the plan already uses
  Cloudflare Turnstile + Resend (D-0006), which keeps data in our accounts.
- **Cloudflare Turnstile** (free, privacy-friendly CAPTCHA alternative) and
  **Resend** (free tier, 100 mails a day): chosen for T-11. Not verified again here.
- **HTML constraint validation** (`required`, `type="email"`): kept as the
  no-JavaScript check; our script only shows a nicer message.

## Why it matters for us
T-07 (privacy link target), T-11 (sending) and the owner's accessibility test.

## Questions I asked myself
- Correctness: can a valid form look sent when it was not? No: the message says
  it is not connected.
- User reality: a visitor on a phone with no mail app sees the address in the
  message and in the large email line.
- Prior art: above.
- Cost: free; about 1 KB of JavaScript.
