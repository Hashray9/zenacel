---
id: INS-0015
title: Visitor stats come from a token-gated beacon on main builds only; the privacy row is a draft
author: Builder-013
date: 2026-12-15
depth: light
confidence: medium
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-12, Q-0002, T-10, T-11
---

## Finding
1. **Automatic setup is not confirmed for a Workers site.** Cloudflare's docs
   describe injecting the beacon into HTML that passes through a proxied
   zone; nothing found says it covers Workers static assets. So the layout
   adds the beacon itself (manual setup).
2. **Gate: token + branch.** Workers Builds sets `WORKERS_CI_BRANCH` (and
   `CI`, `WORKERS_CI`, `WORKERS_CI_COMMIT_SHA`); the owner saves
   `CF_WEB_ANALYTICS_TOKEN` as a build variable. `astro:env` (server,
   public) inlines both at build time. Only `main` with a token gets the
   script; a malformed token stops the build.
3. **Tested both ways locally:** with the two values set, all three pages
   carry the beacon; without them, none. A stray beacon in a normal build
   fails `tests/guarantees/analytics.test.mjs` (tried).
4. **Privacy row "Visitor counts"** is a draft in DESIGN.md §7, added to
   Q-0002. Its claims (no cookies, nothing stored on the device, no
   following across sites, totals only) follow Cloudflare's own Web
   Analytics FAQ and RUM beacon pages (search summaries; vendor claims).
5. **For T-11:** the privacy "Who sees it" row will name Turnstile and
   Resend; Cloudflare is then named twice (stats and spam check): keep the
   rows consistent.

## What already exists (by name)
- **Cloudflare Web Analytics** (https://developers.cloudflare.com/web-analytics/,
  free, no cookies): adopted. Fits: same account as hosting, no banner.
- **Plausible** (https://plausible.io, open source AGPL; hosted from about
  9 USD a month, self-hosting free but needs a server): cookie-free and
  more detailed goals. Avoid for now: paid or a server to run.
- **Umami** (https://umami.is, MIT; free self-hosted, hosted free tier):
  cookie-free, open source. Copy the idea if the owner ever wants events
  (for example "form sent"); not needed for counting visits.
- **Google Analytics 4** (free): avoid: cookies, consent banner, heavier
  script, more to explain on the privacy page.

## Why it matters for us
Counting starts the moment the owner saves the token; no code change. The
privacy text must stay true if this ever changes.

## For the Second Brain (optional)
- Brain candidate: gate third-party page scripts on the production branch and
  a host-side build variable, and test that a normal build ships none, so
  previews and tests stay clean and no key sits in the repo.

## Questions I asked myself
- Correctness: what if the token is wrong or has quotes? The build stops
  with a plain message instead of writing it into the page.
- User reality: the owner sets one variable in Cloudflare; the numbers show
  in the dashboard they already use.
- Prior art: above.
- Cost: free; one small deferred script on the live site only.
- Boundaries: `astro.config.mjs` and the layout; no protected files.
- Risk: privacy wording must stay true; the owner reads it (Q-0002).

## Sources
- [Cloudflare Web Analytics FAQ](https://developers.cloudflare.com/web-analytics/faq/) (search summary, 2026-12-15)
- [Cloudflare RUM beacon](https://developers.cloudflare.com/speed/observatory/rum-beacon/) (search summary)
- [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration) and [default env vars changelog](https://developers.cloudflare.com/changelog/2025-06-10-default-env-vars/) (search summaries)
- Unverified: Plausible and Umami prices (from memory, not re-checked).
