---
id: INS-0016
title: Contact sending is built and off until the owner saves five values; the build is now a server build
author: Builder-014
date: 2026-12-15
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-11, Q-0001, Q-0002, Q-0003, T-14, T-10, T-12
---

## Finding
1. **Five values switch the form on**: build variable `TURNSTILE_SITE_KEY`;
   Secrets `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_FROM`,
   `CONTACT_TO`. With any missing, the page says "not connected yet" (no
   site key: decided in the page; otherwise the server answers 503
   `not-configured` before calling anything). The owner chose to save the
   inbox later (this session).
2. **Secrets, not Text variables.** `wrangler deploy` replaces runtime
   variables set in the dashboard but keeps Secrets, so the guides say
   "Type: Secret" for all four runtime values.
3. **One on-demand route makes the build a server build.** The deploy config
   moved from `dist/client/wrangler.json` to `dist/server/wrangler.json`
   (`main: entry.mjs`, assets from `../client`, `not_found_handling` kept).
   Checked with `wrangler dev`: pages, `/privacy` redirect, 404 page with
   status 404, robots, images unchanged; `/api/contact` GET 405, foreign
   Origin 403, own Origin 503 `not-configured`. Two guarantee tests that
   named the old path now follow `.wrangler/deploy/config.json`; that changes
   two lines in the append-only folder, so the PR needs the owner's approval.
4. **No SDK.** `src/lib/contact-send.ts` calls Turnstile's `siteverify` and
   Resend's `POST /emails` with an injected `fetch` and 10 s timeouts; unit
   tests use a fake fetch. `reply_to` is the visitor's address; the subject
   is forced to one line.
5. **Turnstile loads on first focus** of the form (explicit render,
   `interaction-only`, dark theme), so readers load nothing from outside and
   the T-12 "only the beacon" HTML guarantee still holds. It was not run
   against the real Turnstile here (network blocked); the browser
   guarantees fake it. The owner's first real send is the end-to-end test
   (TESTS_TO_DO #9).
6. **Previews send real email** once the secrets exist (same Worker). Fine
   for the owner's own tests; worth knowing.

## What already exists (by name)
- **Cloudflare Turnstile** (https://developers.cloudflare.com/turnstile/,
  free): adopted. No cookies for tracking per Cloudflare; invisible for most.
- **Resend** (https://resend.com, free 3,000 a month / 100 a day, one
  domain): adopted per D-0003. Its Node SDK is avoided: `fetch` is enough.
- **Cloudflare Email Routing + Workers `send_email`** (free): Workers can
  send only to verified addresses on the account. Copy the idea if the owner
  wants no outside email service; less flexible and still needs the inbox.
- **Formspree / Web3Forms** (hosted form backends, free tiers): avoid: a
  third party holds the messages and adds its own branding and limits.
- **Honeypot fields** (a hidden field bots fill): copy the idea later only if
  spam gets through Turnstile; not needed now.

## Why it matters for us
The site is complete in code. Turning the form on is owner clicks only
(Turnstile, Resend, inbox). Any future on-demand route lands in the same
server build.

## For the Second Brain (optional)
- Brain candidate: build integrations to answer "not configured" until every
  key is present, so code can ship before accounts exist and nothing half
  works in between.

## Questions I asked myself
- Correctness: two taps on Send, slow network, wrong keys, a bot posting
  from elsewhere: all end in a clear message; nothing hangs (timeouts).
- User reality: a phone visitor types, taps Send, sees "sent"; on failure
  the typed text stays and the email address is offered.
- Prior art: above.
- Cost: free tiers; a Workers request per message (free plan: 100,000 a day).
- Boundaries: two guarantee lines changed (deploy-config path) need the
  owner's approval; no protected file otherwise.
- Risk: personal data (name, email, message) passes through Turnstile and
  Resend only, as the privacy draft says; nothing is stored by the site.

## Sources
- [Cloudflare Turnstile: server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) (search summary, 2026-12-15)
- [Resend: account quotas and limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits) (search summary)
- Local checks with `wrangler dev` and Playwright, 2026-12-15.
- Unverified: Resend's `reply_to` field name (from memory of the API; the SDK uses `replyTo`); Wrangler keeping dashboard Secrets on deploy (from memory).
