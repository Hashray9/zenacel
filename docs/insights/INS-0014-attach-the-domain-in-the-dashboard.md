---
id: INS-0014
title: Attach zenacel.com in the Cloudflare dashboard; routes in wrangler.jsonc would switch off previews
author: Builder-012
date: 2026-12-14
depth: light
confidence: high
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
related: T-10, D-0008, T-09, T-01
---

## Finding
1. **Routes in the config change the defaults.** In Wrangler 4.172.1's
   source (`getSubdomainValues`), `workers_dev` defaults to "no routes in
   the config". Adding `"routes": [{ "pattern": "zenacel.com",
   "custom_domain": true }]` alone would turn the `.workers.dev` address off
   on the next deploy, and preview links can go with it. A deploy publishes
   routes and custom domains **only when the config lists some**; with none
   listed it leaves dashboard-made custom domains alone.
2. **So the domain is attached in the dashboard** (Worker → Settings →
   Domains & Routes → Custom domain), as the owner's guide says. A guarantee
   (`tests/guarantees/hosting.test.mjs`) fails if anyone adds routes without
   `workers_dev: true` and `preview_urls: true`.
3. **Order matters for the owner:** check GoDaddy's records and DNSSEC first;
   onboard on the Free plan and delete the copied parking records (an A or
   CNAME on the hostname blocks a Workers custom domain); then nameservers;
   then the custom domain after Cloudflare's "active" email.
4. **www:** a proxied `AAAA www 100::` record plus the "Redirect from WWW to
   root" template (HTTPS only, so "Always Use HTTPS" goes with it).
5. **Email is untouched:** no MX records are expected (D-0008). Cloudflare
   Email Routing (free) is the natural answer to Q-0001 once the DNS is on
   Cloudflare.

## What already exists (by name)
- **Cloudflare Workers Custom Domains**
  (https://developers.cloudflare.com/workers/configuration/routing/custom-domains/,
  free): the feature used; makes the DNS record and the certificate.
  Adopted, through the dashboard.
- **Cloudflare full setup ("Onboard a domain")**
  (https://developers.cloudflare.com/fundamentals/manage-domains/add-site/,
  free plan): DNS moves, registration stays at GoDaddy. Adopted.
- **Cloudflare Single Redirects, "Redirect from WWW to root"**
  (https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/,
  free plan has a small rule quota): adopted for www.
- **Cloudflare Registrar** (at-cost domain renewals): could replace
  GoDaddy's renewal later and save money each year. Not now: a transfer is
  a separate, owner-only decision; worth a proposal if the owner wants it.
- **Keeping DNS at GoDaddy (CNAME to the Worker)**: avoid; Workers custom
  domains need the zone on Cloudflare, and a CNAME at the bare domain is not
  possible at GoDaddy.

## Why it matters for us
The owner can connect the domain without any code change or merge, and PR
previews keep working. Any later move of the domain into code must set both
flags (the test says so).

## For the Second Brain (optional)
- Brain candidate: before adding a custom domain to a hosting config file,
  check whether the tool's defaults change when routes appear (preview and
  default addresses can switch off); guard it with a config test.

## Questions I asked myself
- Correctness: what if the owner adds the domain before Cloudflare says
  "active"? Step order and the troubleshooting rows cover it.
- User reality: the owner works from a phone; every step names the menu and
  the button, with what they should see.
- Prior art: above.
- Cost: free; GoDaddy's renewal is unchanged; paid upsells are declined.
- Boundaries: docs and one test; no protected file changed.
- Risk: DNS changes affect a real domain; the guide checks email records
  and DNSSEC first and gives the undo (GoDaddy default nameservers).

## Sources
- [Cloudflare: Workers Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) (search summary, 2026-12-14)
- [Cloudflare: Onboard a domain](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/) (search summary)
- [Cloudflare: Change your nameservers (full setup)](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) (search summary)
- [Cloudflare: Redirect www to root](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) (search summary)
- Wrangler 4.172.1 source, `node_modules/wrangler/wrangler-dist/cli.js` (read in this session)
- Unverified: GoDaddy's exact button names (from help summaries).
