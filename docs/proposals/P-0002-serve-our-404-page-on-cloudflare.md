---
id: P-0002
title: Make Cloudflare show our own 404 page for unknown addresses
author: Builder-008
date: 2026-12-12
status: implemented
decided: 2026-12-14
decision_quote: "approve P-0002"
session: https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e
---

## Suggestion
Add one setting to `wrangler.jsonc` (a protected file): `"assets": { "not_found_handling": "404-page" }`. It tells Cloudflare to answer an unknown address with the site's own `404.html` (built in T-07) instead of an empty page.

## Why
I tested both settings locally with Cloudflare's own tool (wrangler). With today's settings an unknown address returns an empty 404 (0 bytes); with this setting it returns our styled "Page not found" page with the header and footer. I also built the site with the setting added and the Astro adapter kept it (`"assets":{"not_found_handling":"404-page","directory":"."}`). Backs INS-0010.

## Cost
Free. One line. No effect on speed.

## Risk
Very low. Only unknown addresses change. Reverting is deleting the line.

## Alternatives
- Leave it: visitors who mistype an address see a blank page.
- Cloudflare's other mode, `single-page-application`, would send every unknown address to the home page. Wrong for a site with real pages and search engines: they would see wrong "found" answers.

## Sources
- Cloudflare Workers static assets, "Routing" (`not_found_handling`): https://developers.cloudflare.com/workers/static-assets/routing/ (not re-read in this session; the behaviour was tested locally instead).
