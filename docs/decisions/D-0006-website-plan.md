---
id: D-0006
title: Version 1 plan - one-page site in 12 tasks, static pages plus one contact endpoint
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
- Scope: `docs/product/REQUIREMENTS.md`. Queue: `docs/BUILD_PLAN.md`, T-01 to
  T-12, one PR each, one builder at a time (no lanes).
- Architecture: Astro builds static pages served by Cloudflare; the only
  server code is `/api/contact` (Turnstile check, then Resend email).
- Project rules: `CLAUDE.md` "Project rules"; three are checked by
  `npm test` (`scripts/project.config.mjs` rules).

## Why
The owner approved the plan: "Approve the plan (Recommended)" (2026-12-09),
with no fixed deadline ("No fixed date (Recommended)").

## Consequences
- The Work section is not built until real projects exist.
- T-11 (sending the form) waits for Q-0001.
- Owner tasks: a free Cloudflare account (T-01), the domain move at GoDaddy
  (T-10), reading the privacy text (T-07), phone checks on previews.
