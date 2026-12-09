# Handoff

The note between sessions. Newest state on top. Update it at every checkpoint.
With lanes on, each lane keeps its own current state in `docs/handoff/<lane>.md`
and this file keeps the history and joint tasks.

**Read [`docs/map/README.md`](map/README.md) first.**

## Current state (2026-12-09, Architect-001, plan approved)
- Set-up done: repo settings, Claude GitHub App, cloud environment `zenacel`,
  PR-agent routine, merge switch on (3 green CI runs on main).
- Plan approved (D-0006): `docs/product/REQUIREMENTS.md`, `docs/BUILD_PLAN.md`
  T-01 to T-12, project rules in `CLAUDE.md` and `scripts/project.config.mjs`.
  Owner answers: domain zenacel.com at GoDaddy (D-0008), no email yet (Q-0001),
  hero drops "delivered in weeks" and no LinkedIn (D-0007), no deadline.
- The plan is in PR from `claude/fix-website-plan` (protected files: needs the
  owner's `approve PR #N`, then `pr-tools.mjs ensure-labels` and
  `human-approve`; the labels did not exist yet).
- Next: T-01 (`Build next` in a new cloud session).

## Earlier state (2026-12-09, Architect-001, set-up)
- The Second Brain system is unpacked; `npm test` passes (no stack steps yet).
- Decisions: D-0001 (the system), D-0002 (no real data; India DPDP only),
  D-0003 (stack: Astro 7, Tailwind v4, no UI framework, native animation,
  Cloudflare, Turnstile + Resend), D-0004 (`DESIGN.md` is the source of truth).
- Next: the owner's one-time clicks (`docs/automation/SETUP.md`), then Phase B
  (requirements → plan: fill CLAUDE.md architecture/rules, the build plan,
  `docs/product/REQUIREMENTS.md`), then T-01.
- Watch: the owner's laptop has Node 22.16; Astro 7.4 needs >= 22.23.4.
  `.nvmrc` says `22` (CI takes the newest 22.x, which is fine).
