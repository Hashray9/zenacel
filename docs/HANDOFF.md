# Handoff

The note between sessions. Newest state on top. Update it at every checkpoint.
With lanes on, each lane keeps its own current state in `docs/handoff/<lane>.md`
and this file keeps the history and joint tasks.

**Read [`docs/map/README.md`](map/README.md) first.**

## Current state (2026-12-16, Builder-019, background lines left to right)
- PR #38 (logo draws upward) merged. Branch `claude/fix-hero-lines-left-to-right`:
  `spawnSignal` in `src/lib/dot-grid.ts` always picks a grid row (lines move
  left to right only); `--grid-lines` is 6 (was 4). The column code paths in
  `advance` / `drawSignal` stay, unused by new lines.
- Unit test `dot-grid.test.mjs`: "both directions" became "every line on a
  row" (stricter). New guarantee `hero-lines-left-to-right.test.mjs`.

## Earlier state (2026-12-16, Builder-018, logo draws upward, merged as PR #38)
- PR #37 (phone typing) merged. Branch `claude/fix-logo-draw-upward`: the
  hero logo's lines draw bottom to top. Only the `mark-draw` keyframe changed
  (starts at `calc(var(--l) * var(--draw-direction))`, theme value `-1px`);
  edge coordinates unchanged. New guarantee `logo-draws-upward.test.mjs`.
- A unitless `calc(-1 * var(--l))` snaps instead of animating in Chromium:
  keep the offset a length.

## Earlier state (2026-12-16, Builder-017, phone typing, merged as PR #37)
- PR #35 (phone field, D-0010) merged. Branch `claude/fix-phone-typing`:
  `typedPhone` / `maxDigits` in `src/lib/contact-check.ts`; `trunk` added to
  the generated country list (`npm run countries`); the box cleans on every
  input and on country change (no `maxlength`).
- Two lines in the append-only browser guarantee changed (they recorded the
  number as typed, with spaces): needs the owner's "approve PR #N".

## Earlier state (2026-12-16, Builder-016, phone field, merged as PR #35)
- Branch `claude/fix-phone-field` (owner's request; D-0010): required Phone
  with country list (243, India first) and flag; `phoneDigits` in
  `src/lib/contact-check.ts` shared by page and server; `npm run countries`
  (`design/make-countries.mjs`, dev deps libphonenumber-js and flag-icons)
  generates `src/content/countries.ts`, `public/flags/`, DESIGN.md §12.
- Privacy "What we collect" names the phone number (owner to confirm).
- Append-only lines changed in `faq-contact.test.mjs` (fields test) and
  protected `package.json`: needs the owner's "approve PR #N".
- PR #33 (email hidden, D-0009) merged; zenacel.com attached by the owner.

## Earlier state (2026-12-16, Builder-015, fix: hide contact email, merged as PR #33)
- T-11 merged as PR #31. The owner connected the form (Turnstile, Resend,
  `CONTACT_TO` = their own inbox) and a test message arrived. zenacel.com is
  active on Cloudflare; the custom domain was not attached yet when last
  checked (owner following DOMAIN_SETUP steps 4 to 6).
- Branch `claude/fix-hide-contact-email`: `site.contact.showEmail: false`
  hides the address on the home page, footer ("Start a project" instead),
  privacy page (links to the form) and in the messages (D-0009). No-JS:
  form action `/api/contact`, message "Sending this form needs JavaScript...",
  plain posts redirect 303 to `/#contact`.
- Three lines changed in append-only guarantees (they now follow
  `showEmail`): needs the owner's "approve PR #N". New:
  `tests/guarantees/hidden-email.test.mjs`, three browser checks.
- Q-0001 answered. Map: faq-contact, header-footer, privacy-404, README.

## Earlier state (2026-12-15, Builder-014, T-11 merged as PR #31)
- Built on `claude/t11-contact-sending` (owner: build now, inbox later):
  `src/pages/api/contact.ts` (POST only, Origin check, JSON <= 16 KB),
  `src/lib/contact-send.ts` (limits, Turnstile siteverify, Resend via fetch,
  `not-configured` until all keys and `CONTACT_TO`), `src/scripts/turnstile.ts`
  (loads on first focus), `contact-form.ts` (sending / sent / failed),
  `Contact.astro` (`data-sitekey` only with `TURNSTILE_SITE_KEY`),
  `astro.config.mjs` env schema, `.env.example`.
- The build is now a server build: deploy config `dist/server/wrangler.json`.
  Two guarantee lines changed to follow `.wrangler/deploy/config.json`:
  needs the owner's "approve PR #N".
- Tests: `tests/unit/contact-send.test.mjs` (8),
  `tests/guarantees/browser/contact.spec.mjs` (5), deploy-config guarantee +1.
- Owner answered in this session: Q-0003 (all three form messages approved)
  and Q-0002 (whole privacy page approved, 12 months). Recorded in this PR.
  Guides TURNSTILE_SETUP.md, RESEND_SETUP.md; SERVICES; TESTS_TO_DO #9.
- Map: faq-contact, foundation, privacy-404, not-built-yet, README. INS-0016.
- Next: the build queue is empty. Owner to do: DOMAIN_SETUP, WEB_ANALYTICS,
  TURNSTILE, RESEND (inbox when ready), answer Q-0001, test round.

## Earlier state (2026-12-15, Builder-013, T-12 merged as PR #29)
- Built on `claude/t12-visitor-stats`: `src/lib/analytics.ts`
  (`beaconConfig`: token + branch `main`, else nothing; bad token stops the
  build), `astro.config.mjs` `env.schema` (`CF_WEB_ANALYTICS_TOKEN`,
  `WORKERS_CI_BRANCH`), beacon in `BaseLayout.astro`. Privacy row
  "Visitor counts" in `site.ts` and DESIGN.md §7 (draft, added to Q-0002).
- Tests: `tests/unit/analytics.test.mjs`, guarantee
  `tests/guarantees/analytics.test.mjs`. Checked both builds locally.
- Owner guide `docs/product/WEB_ANALYTICS_SETUP.md`; SERVICES, TESTS_TO_DO #8.
- Map: `visitor-stats.md` (new), README, privacy-404, foundation,
  not-built-yet. Insight INS-0015. No protected files.
- Queue after this: only T-11, which waits for Q-0001 (inbox). Nothing else
  to build until the owner answers or adds tasks.

## Earlier state (2026-12-14, Builder-012, T-10 merged as PR #27)
- Built on `claude/t10-connect-domain`: owner guide
  `docs/product/DOMAIN_SETUP.md` (GoDaddy records and DNSSEC, Cloudflare Free
  onboarding, delete parking records, nameservers, custom domain in the
  dashboard, www redirect, Always Use HTTPS, checks, undo).
- Guarantee `tests/guarantees/hosting.test.mjs`: routes in the Wrangler
  config need `workers_dev` and `preview_urls` true (Wrangler turns them off
  by default otherwise); the guide names the Worker and domain the code uses.
- No protected files. SERVICES, CLOUDFLARE_SETUP, TESTS_TO_DO #7.
- Map: foundation (rule 10, edge cases, decisions), not-built-yet. INS-0014.
- Owner to do: follow the guide. Then share pictures appear (T-09).
- Next: T-11 waits for Q-0001 (inbox); T-12 (visitor stats) is next in the
  queue and needs nothing from the owner.

## Earlier state (2026-12-14, Builder-011, T-09 merged as PR #25)
- Built on `claude/t09-search-sharing`: `site: https://zenacel.com` and
  `@astrojs/sitemap` (not-found page filtered out) in `astro.config.mjs`;
  `BaseLayout.astro` adds canonical (with final slash), Open Graph and
  Twitter card tags, icon and manifest links, `noindex` prop (404 uses it);
  `src/pages/robots.txt.ts`; `src/lib/share-image.ts`.
- `design/make-images.mjs` (`npm run images`) writes `public/` (favicon.svg,
  favicon-32.png, apple-touch-icon.png, icon-512.png, og-image.png,
  site.webmanifest) and `design/images.lock.json` from the theme, logo,
  hero drawing, statement and Inter.
- Guarantee: `tests/guarantees/search-sharing.test.mjs`. Lighthouse 100 in
  all four groups locally.
- Protected: `package.json`, lockfile: needs the owner's "approve PR #N".
- Map: `search-sharing.md` (new), README, foundation, privacy-404,
  quality-checks, not-built-yet. TESTS_TO_DO #6. Insight INS-0013.
- Next: T-10 (connect zenacel.com; share pictures appear only after it).
  T-11 still waits for Q-0001.

## Earlier state (2026-12-14, Builder-010, T-08 merged as PR #23)
- Built on `claude/t08-quality-checks`: `playwright.config.mjs` (Chromium,
  site served by `wrangler dev` on port 8799), browser guarantees in
  `tests/guarantees/browser/pages.spec.mjs` (home, privacy, not-found at
  360 / 768 / 1280 px: status, no sideways scroll, one h1, no errors, axe
  WCAG 2.2 AA, square keyboard focus, screenshots), `lighthouserc.json`
  (performance and accessibility >= 95, script files < 50 KB; reports to
  files only). `npm test` step "Browser checks"; CI installs Chromium, runs
  Lighthouse on ready PRs, keeps `quality-reports` for 14 days.
- Today: zero axe violations; Lighthouse 100 / 100 on both pages.
- Protected files changed (`package.json`, lockfile, CI, `.gitignore`,
  `scripts/project.config.mjs`): needs the owner's "approve PR #N".
- Map: `quality-checks.md` (new), README, foundation, not-built-yet.
  Insight INS-0012.
- Next: T-09 (search and sharing). Add new pages to `pages.spec.mjs` and
  `lighthouserc.json`. A favicon will stop Chromium's favicon probe (already
  ignored). T-11 still waits for Q-0001.

## Earlier state (2026-12-14, Builder-009, T-14 merged as PR #21)
- Built on `claude/t14-cloudflare-404` (P-0002, approved): one line in the
  protected `wrangler.jsonc`, `"assets": { "not_found_handling": "404-page" }`.
  The PR needs the owner's "approve PR #N".
- Checked with `wrangler dev`: `/nope` and `/a/b/c.png` answer 404 with our
  page; `/` and `/privacy/` answer 200; `/privacy` redirects (307) to
  `/privacy/` (Cloudflare's default, unchanged).
- Guarantee: `tests/guarantees/cloudflare-404.test.mjs` (setting in
  `wrangler.jsonc` and in the generated `dist/client/wrangler.json`, 404.html
  built). Removing the line makes it fail (tried).
- Map: `privacy-404.md`, README. TESTS_TO_DO row #5. Insight INS-0011.
  P-0002 marked implemented.
- Next: T-08 (quality checks). T-09 must pick one address form (with the
  final slash today) for canonical links and the sitemap (INS-0011).
  T-11 still waits for Q-0001.

## Earlier state (2026-12-12, Builder-008, T-07 ready for review)
- Built on `claude/t07-privacy-404`: `/privacy` (`src/pages/privacy.astro`:
  `PageTitle` h1, then one `SectionRow` per topic), `404.astro`,
  `PageTitle.astro`; words in `site.privacy` / `site.notFound` and DESIGN.md
  section 7, marked as a draft for the owner to read.
- Owner questions: Q-0002 (is the text true, is 12 months right). Proposal
  P-0002 (one line in protected `wrangler.jsonc` so Cloudflare shows our 404
  page; today it returns an empty 404). Not built until "approve P-0002".
- I could not open the DPDP Rules text (host blocked); wording follows the
  Act's themes. T-11 must name the providers and re-check (INS-0010).
- Guarantees: `tests/guarantees/privacy-404.test.mjs`. Checked in Chromium
  (via wrangler with the 404 setting) at 1280 and 360 px: no sideways scroll.
- Map: `docs/map/privacy-404.md` (new), README, header-footer, faq-contact,
  not-built-yet. Insight INS-0010. No protected files changed.
- Next: T-08 (quality checks). T-11 still waits for Q-0001.

## Earlier state (2026-12-11, Builder-007, T-06 merged as PR #16)
- Built on `claude/t06-faq-contact`: `Faq.astro` (native `<details>` in a
  `SectionRow`), `Contact.astro` (large mailto email, underline fields, Send
  line link, `aria-live` message, privacy link), `src/scripts/contact-form.ts`
  (shows the messages), `src/lib/contact-check.ts` (name and email checks),
  theme tokens, `SectionRow` option `last`.
- Owner decision (this session): until T-11 a valid Send shows "The form is
  not connected yet. Please email us at hello@zenacel.com." Added to
  DESIGN.md section 7 and the content file.
- Works without JavaScript: browser validation, and the form's action is the
  `mailto:` address until T-11 swaps in `/api/contact`.
- Guarantees: `tests/guarantees/faq-contact.test.mjs`; unit test
  `tests/unit/contact-check.test.mjs`.
- Checked in Chromium at 1280 and 360 px: no sideways scroll, FAQ opens,
  messages appear, no console errors.
- Map: `docs/map/faq-contact.md` (new), README, sections, header-footer,
  not-built-yet. Insight INS-0009. No protected files changed.
- Next: T-07 (privacy and 404 pages). `/privacy` is already linked beside
  Send and in the footer. T-11 still waits for Q-0001.

## Earlier state (2026-12-10, Builder-006, T-13 merged as PR #14)
- Built on `claude/t13-unknown-classes` (P-0001, approved): ESLint 10.16 +
  `eslint-plugin-better-tailwindcss` 4.12 (`no-unknown-classes` only) +
  `astro-eslint-parser` + `@typescript-eslint/parser`; `eslint.config.mjs`
  reads the theme and allows each component's own classes only in the file
  whose `<style>` block styles them. `npm run lint:classes`, new `npm test`
  step "Unknown classes (ESLint)" (under 1 s).
- It found three unused class names (`hero`, `mark` in Hero.astro,
  `line-link-arrow` in LineLink.astro); removed, no visible change.
- Guarantee: `tests/guarantees/unknown-classes.test.mjs`.
- Protected files changed (`package.json`, `scripts/project.config.mjs`):
  the PR needs the owner's "approve PR #N".
- Map: `docs/map/foundation.md`, README. Insight INS-0008. P-0001 implemented.
- Next: T-06 (FAQ and contact form). Hooks for scripts are `data-`
  attributes, not classes (INS-0008).

## Earlier state (2026-12-10, Builder-005, T-05 merged as PR #11)
- Built on `claude/t05-sections`: `SectionRow.astro` (h2 label left,
  content right, rule below; one column at 960 px or narrower) and
  `What.astro`, `Services.astro`, `Why.astro`, `Process.astro`, all from
  `site.ts`, inside the page container in `index.astro`. Theme tokens for
  the reference page's gaps (`grid-cols-row`, `grid-cols-service`, …).
- New guarantees (`tests/guarantees/sections.test.mjs`): order, one h2 per
  section naming it, no skipped heading levels, items in content order,
  `role="list"`, no Work section.
- Checked in Chromium at 1280 / 768 / 360 px against the reference page:
  same widths, columns and step spacing; headings a few px shorter because
  DESIGN.md's 1.3 line height wins over the reference's 1.6.
- Map: `docs/map/sections.md` (new), README, header-footer, not-built-yet.
  Insight INS-0007. Owner check added (TESTS_TO_DO #3). No protected files.
- Next: T-06 (FAQ and contact form). Build both rows with `SectionRow`.
  The "form not connected yet" text is not in DESIGN.md: ask the owner
  (INS-0004 point 3).

## Earlier state (2026-12-10, Builder-004, T-04 merged as PR #9)
- Built on `claude/t04-hero`: `Hero.astro` (intro, the only h1, "Start a
  project", `id="top"`), the logo drawing as build-time SVG from
  `src/lib/hero-mark.ts` (points, lines, seeded stars) animated by CSS only,
  and the dot grid canvas (`src/lib/dot-grid.ts` pure logic,
  `src/scripts/dot-grid.ts` browser part; every value from `--grid-*` in the
  theme; paused off screen and in hidden tabs; still for reduced motion).
- New guarantees (`tests/guarantees/hero.test.mjs`): design points and line
  order, every animation inside `prefers-reduced-motion: no-preference`
  (whole site), finished logo at rest, theme defines every grid value,
  `src/lib/` takes randomness and time as inputs. Unit tests for both libs.
- Checked in Chromium at 360 / 768 / 1280 px and with reduced motion:
  positions match the reference page; no sideways scroll; no console errors.
- Map: `docs/map/hero.md` (new), README, header-footer, not-built-yet.
  Insight INS-0006. Owner phone test added (TESTS_TO_DO #2).
- No protected files changed.
- Next: T-05 (What, Services, Why, Process). Sections go under `<Hero />`
  in `src/pages/index.astro`; any motion must sit inside the
  no-preference media block (INS-0006, point 2).

## Earlier state (2026-12-10, Builder-003, T-03 ready for review)
- Built on `claude/t03-header-footer`: `Header.astro` (sticky, logo, nav,
  current section via `scripts/nav-current.ts`, only Contact at 640 px or
  narrower), `Footer.astro` (two columns, outlined wordmark, legal line +
  Privacy), `LineLink.astro` (link or button, `transform: scaleX`),
  `src/assets/logo/` (mark, wordmark), `lib/links.ts` (`/#section` off home).
- Found and fixed: Tailwind was reading tests/ and docs/ and shipping their
  example classes; now `src/` only (INS-0005).
- New guarantees: logo geometry, header/footer on every page, rule 3 on the
  built CSS + JS under 50 KB, no arbitrary classes in the built CSS.
- Map: `docs/map/header-footer.md` (new). Owner phone test added (TESTS_TO_DO #1).
- No protected files changed.
- Next: T-04 (hero: logo drawing + dot grid). Use `LineLink` for "Start a
  project"; animate only transform/opacity/stroke-dashoffset (tested now).

## Earlier state (2026-12-09, Builder-002, T-02 merged as PR #5)
- Built on `claude/t02-content-guards`: `src/content/site.ts` holds every
  word (§7 with D-0007, §6 labels, reference screen-reader labels);
  `tests/guarantees/` (node --test + parse5): content matches DESIGN.md,
  built page text only from the content file, no radius, style guards work;
  Stylelint (core rules + postcss-html) refuses raw values outside the
  theme; theme drops more Tailwind default scales.
- `npm test` order: ... Prettier, Stylelint, Astro build, Site guarantees.
- Protected files changed (package.json, project.config.mjs): owner approval.
- Knowledge: INS-0004 (how to write components so the text test passes),
  P-0001 proposed (flag Tailwind classes that do nothing).
- For T-03: render every string as its own text node; the arrow is
  `site.arrow` in an `aria-hidden` span; check how "→" looks (INS-0003).
- For T-06: the "form not connected yet" wording is not in DESIGN.md: ask
  the owner, add it to DESIGN.md, then to the content file (INS-0004).
- Next: T-03 (header and footer).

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
