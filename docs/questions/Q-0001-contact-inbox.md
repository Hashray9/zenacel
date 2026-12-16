---
id: Q-0001
title: Which inbox should receive contact-form messages and mail sent to hello@zenacel.com?
author: Architect-001
date: 2026-12-09
status: answered
answered: 2026-12-16
session: local VS Code session (no transcript link)
---

## Question
zenacel.com has no email yet. Where should messages from the website's
contact form, and mail sent to the address shown on the site, arrive?

## Recommended answer
**Cloudflare Email Routing (free)**: forward `hello@zenacel.com` to an inbox
the owner already reads (for example a personal Gmail). The contact form sends
through Resend's free plan (3,000 emails a month, 100 a day) to the same
address. Upgrade to a full mailbox (Google Workspace or Zoho, paid or
limited-free) only when replying from `@zenacel.com` matters.

## Other options
- Google Workspace (paid per user): full Gmail on `@zenacel.com`.
- Zoho Mail (a free plan for small teams exists; check current limits).
- A different address than `hello@`.

## What we do until answered
The form is built and checks its fields, but says it is not connected yet
(T-06). T-11 (sending) and the launch wait for this answer. The site shows the
placeholder `hello@zenacel.com`.

## Answer
Owner, 2026-12-16 (Builder-015's session): "hide contact email as of now, i set mx later on, no need as of now", then "ok lets connect then guide me". The owner connected the contact form to an inbox they already have (saved only in Cloudflare as `CONTACT_TO`, not in the repo) and confirmed "message received". Mail **to** hello@zenacel.com waits until the owner sets up mail for the domain (MX records); until then the address is hidden on the site (D-0009).
