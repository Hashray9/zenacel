# Handoff

The note between sessions. Newest state on top. Update it at every checkpoint.
With lanes on, each lane keeps its own current state in `docs/handoff/<lane>.md`
and this file keeps the history and joint tasks.

**Read [`docs/map/README.md`](map/README.md) first.**

## Current state (2026-12-09, Builder-002, T-02 in progress)
Branch `claude/t02-content-guards`, draft PR. Plan:
1. `src/content/site.ts`: every word of `DESIGN.md` §7 (D-0007 applied) plus
   §6 labels and the reference page's screen-reader labels.
2. Guarantee tests (`tests/guarantees/`, `node --test`, no library): content
   matches DESIGN.md / reference; built page text comes only from the content
   file; no radius anywhere (source and built CSS); the style guards still
   catch `#ff0000`, `py-[130px]`, raw px and a radius.
3. Stylelint (+ postcss-html for `.astro`) refusing raw colours, units and
   radii outside `theme.css`.
4. Theme: also reset Tailwind's default text, leading, tracking, container,
   ease and animate scales.
Protected files change (package.json, project.config.mjs): owner approval.

## Earlier state (2026-12-09, Builder-001, T-01 merged as PR #3)
- Built on `claude/t01-foundation`: Astro 7.4.14 + Tailwind 4.3.5 +
  `@astrojs/cloudflare` 14.4.10, TypeScript 6 strict; `src/styles/theme.css`
  (every token of `DESIGN.md` §3–§5, Tailwind defaults removed); Inter and
  Lekton bundled from `@fontsource` (Latin only); one plain page with the
  hero statement; `stackSteps` = astro check, Prettier, build; `.nvmrc`
  22.23.4; `wrangler.jsonc`; owner guide `docs/product/CLOUDFLARE_SETUP.md`.
- Map: `docs/map/foundation.md` (new). Insight: INS-0003.
- Protected files changed (package.json, .nvmrc, .gitignore, CI,
  project.config.mjs): the PR needs the owner's `approve PR #N`.
- Owner to do: connect Cloudflare (guide above) so PRs get preview links.
- Next: T-02 (content file with all of §7, text and radius guards).
  Breakpoints are desktop first: `max-md:` (≤ 960 px), `max-sm:` (≤ 640 px).

## Earlier state (2026-12-09, Architect-001, plan approved)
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
