---
id: INS-0010
title: Our 404 page is not shown by Cloudflare yet; the privacy words are a draft
author: Builder-008
date: 2026-12-12
depth: light
confidence: medium
session: https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e
related: T-07, T-11, P-0002, Q-0002, D-0002
---

## Finding
1. **Cloudflare returns an empty 404 for unknown addresses** unless
   `wrangler.jsonc` says `"assets": { "not_found_handling": "404-page" }`.
   Tested locally with wrangler: 0 bytes without it, our page with it. The
   Astro adapter keeps the setting in its generated config. `wrangler.jsonc`
   is protected, so this is proposed as P-0002.
2. **The privacy words are a draft.** The DPDP Rules 2025 text (Rule 3,
   notice) could not be opened from this session (the hosts are blocked), so
   the wording follows the Act's notice themes from search summaries: what is
   collected and why, how to withdraw consent and exercise rights, how to
   complain to the Data Protection Board. A search source said Rule 3 takes
   effect 18 months after notification (about May 2027); not verified. The
   owner reads the text (Q-0002); T-11 should check the Rules again.
3. **T-11 must update the page**: name the spam check (Turnstile) and email
   service (Resend) under "Who sees it", say if an IP address is read, and
   keep "What we collect" true to the form's fields. A guarantee test keeps
   the words in DESIGN.md and the content file in step.
4. **Privacy and 404 pages have their own title** in the content file;
   T-09 (search and sharing) must keep them when it adds canonical links and
   the sitemap (leave `/404` out of the sitemap).
5. **`PageTitle.astro`** is the h1 block for pages other than home.

## What already exists (by name)
- **India's DPDP Act 2023 and DPDP Rules 2025, Rule 3 (notice)**: the law
  the page follows. Free. Official text should be re-read (not verified here).
- **Automattic's open-source legal documents** (privacy policy, CC BY-SA):
  a plain-language model to copy the tone from. Free. Written for GDPR and
  US law; we copy the idea, not the text. Not re-checked here.
- **Policy generators (Termly, iubenda)**: free tiers exist. Avoid: generic,
  mostly GDPR/CCPA, would add wording we cannot stand behind.

## Why it matters for us
The owner must be able to stand behind every sentence; a wrong promise on a
privacy page is worse than a short page.

## Questions I asked myself
- Correctness: is every sentence true today? The form sends nothing yet
  (T-06), so nothing is collected under these words until T-11.
- User reality: a visitor wants to know if their message is safe; the page
  is short, one idea per row.
- Prior art: above.
- Cost: free; no JavaScript.
