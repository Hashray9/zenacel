---
id: D-0008
title: The site lives at zenacel.com (registered at GoDaddy, DNS moved to Cloudflare in T-10)
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
- The owner owns **zenacel.com**, registered at **GoDaddy**.
- In T-10 the domain's nameservers move to Cloudflare (the registration stays
  at GoDaddy) so Cloudflare serves the site with free HTTPS.
- Until then the site runs on Cloudflare's free preview address.
- No email is set up on zenacel.com yet; the email choice is Q-0001.

## Why
The owner: "I already own one" → "zenacel.com", bought at "GoDaddy"; on
email: "we have not configured the mail service, leave it for now, we will
decide it later on".

## Consequences
- Before moving nameservers, check GoDaddy for existing DNS records (there
  should be no mail records; if there are, copy them to Cloudflare first).
- `hello@zenacel.com` on the site stays a placeholder until Q-0001 is answered.
