# Build plan (the work queue)

Builders take the **first unchecked item**. The owner reorders anything from
the Control Room ("move T-06 before T-03", "pause T-07"). An item that waits
for another task says so ("after T-04", "needs Q-0002") and is skipped until
then. An item that names a proposal (P-NNNN) must point to an approved one
(`check-approvals.mjs` enforces this). With lanes on, every open item carries
`[<lane>]` or `[joint]` after its box.

Item format: `- [ ] **T-NN Title.** What to build, how to know it works,
which decisions / insights it follows.` Keep each item one PR's worth; split
big work into parts (T-07, T-07b, T-07c…). Big features start with a
**design** task (a short spec, no code) before the build tasks.

## Queue

All tasks follow D-0003 (stack), D-0004 (`DESIGN.md` is the truth), D-0006
(plan) and the project rules in `CLAUDE.md`. Section numbers (§) are `DESIGN.md`'s.

- [x] **T-01 Foundation and dry run.** Astro 7 (static, TypeScript strict) +
  Tailwind v4 + `@astrojs/cloudflare`; `.nvmrc` raised to the Node version
  Astro needs; `src/styles/theme.css` with every token from §3–§5 (colours,
  type scale, spacing, 0 radius); Inter and Lekton via the Astro Fonts API;
  a plain page showing the hero statement in the right fonts on `--bg`.
  `stackSteps`: `astro check`, Prettier check (Astro + Tailwind plugins),
  `astro build`; the CI `check` job installs them. Cloudflare connected to the
  repo so every PR gets a preview link (owner: free Cloudflare account, guide
  `docs/product/CLOUDFLARE_SETUP.md`). First map pages. Creates the GitHub
  labels (`pr-tools.mjs ensure-labels`). *Works when:* `npm test` and CI are
  green and the owner opens the preview on their phone. *Small on purpose:
  proves the loop phone → PR → review → merge.*
- [x] **T-02 Theme and content guards.** One content file holding every word
  from §7 (with D-0007's changes); a test that the page text matches it; a
  test that no `rounded-*` class or non-zero radius appears; Stylelint (or an
  equivalent check) refusing raw values outside `theme.css`. *Works when:* a
  deliberate hard-coded colour or `py-[130px]` makes `npm test` fail.
- [x] **T-03 Header and footer.** §5 header (sticky, 76 px, logo, nav, current
  section highlighted, only "Contact" under 640 px), §6 footer (two columns,
  outlined wordmark, legal line; no LinkedIn, D-0007), the line-link component
  (§6). Logo via Astro's SVG import from `design/assets/zenacel-logo.svg`.
- [x] **T-04 Hero.** §6 hero: intro line, headline "Software built around your
  business.", line link; the logo drawing (vertices, edges, seeded stars,
  timings); the canvas dot grid with four moving lines, colours read from
  theme variables, paused when off-screen or the tab is hidden; reduced motion
  shows the finished state (§10).
- [x] **T-05 Sections.** What, Services (list rows), Why (three principle rows
  with white panels), Process (four steps, 2×2 and 1-column breakpoints).
- [x] **T-13 Flag classes that do nothing (P-0001).** Add ESLint with
  `eslint-plugin-better-tailwindcss`, only its `no-unknown-classes` rule
  (renamed from `no-unregistered-classes` in version 4), reading
  `src/styles/theme.css` as the entry point, run by `npm test` on `src/`.
  Changes protected files (`package.json`, `scripts/project.config.mjs`), so
  the PR needs the owner's "approve PR #N". *Works when:* a typo such as
  `text-hreo` or a removed default such as `shadow-lg` in a component makes
  `npm test` fail, and today's components pass. Follows INS-0004.
- [x] **T-06 FAQ and contact form.** Native `<details>` FAQ; contact block
  (large email, underline fields with Lekton labels, Send line link,
  `aria-live` message). Checks empty name and invalid email; until T-11 it
  says the form is not connected yet. Works without JavaScript.
- [x] **T-07 Privacy and 404 pages.** Plain-English `/privacy` for India's DPDP
  Act (what the form collects, why, how long kept, how to ask for deletion,
  contact), checked against the Act's current notice rules; linked from the
  footer and beside Send. A 404 page in the same style. *Owner reads the
  privacy text.*
- [x] **T-14 Serve our 404 page on Cloudflare (P-0002).** Add
  `"assets": { "not_found_handling": "404-page" }` to `wrangler.jsonc`
  (protected: the PR needs the owner's "approve PR #N"). A guarantee test
  that the setting is present and `dist/client/404.html` exists. Update the
  map page `privacy-404.md` and the owner test row #5. *Works when:* a wrangler
  run on the built site answers an unknown address with the "Page not found"
  page (status 404) and `/privacy` still answers 200. Follows INS-0010.
- [x] **T-08 Quality checks.** Playwright screenshots at 360 / 768 / 1280 px
  (no horizontal scroll at 360), axe accessibility checks, one-`h1` test,
  Lighthouse CI budgets (performance and accessibility ≥ 95, JS < 50 KB) on
  ready PRs.
- [x] **T-09 Search and sharing.** Title, description, canonical URL,
  `@astrojs/sitemap`, `robots.txt`, favicon set (§8), Open Graph image
  1200 × 630 (§8). *Owner looks at the share image.*
- [x] **T-10 Connect zenacel.com.** Guide `docs/product/DOMAIN_SETUP.md`: add
  the site in Cloudflare, check GoDaddy's existing DNS records, switch
  GoDaddy's nameservers to Cloudflare's, attach the domain to the site, HTTPS
  on. Follows D-0008. *Owner: about 10 minutes of clicks.*
- [x] **T-11 Make the contact form send.** Needs Q-0001. `/api/contact`
  on-demand route: validate input, verify Turnstile, send with Resend to the
  chosen inbox; keys in Cloudflare secrets only; `.env.example` lists the
  names. Guides `TURNSTILE_SETUP.md`, `RESEND_SETUP.md`.
- [x] **T-12 Visitor stats.** Cloudflare Web Analytics (no cookies); mention
  it in the privacy page.

### Paused by the owner: not taken by "Build next"

## Log
- 2026-12-09 T-01 done by Builder-001: Astro 7.4 + Tailwind v4 + Cloudflare adapter, theme tokens, bundled fonts, one plain page, Cloudflare guide (INS-0003).
- 2026-12-09 T-02 done by Builder-002: content file with every word, guarantee tests (text, radius, guards), Stylelint, stricter theme (INS-0004, P-0001 proposed).
- 2026-12-10 T-03 done by Builder-003: header (sticky, current section), footer, line link, logo SVGs; Tailwind limited to src/ (INS-0005).
- 2026-12-10 T-04 done by Builder-004: hero with CSS-only logo drawing (seeded stars), dot grid canvas from theme values, reduced-motion guarantee (INS-0006).
- 2026-12-10 T-05 done by Builder-005: SectionRow plus What, Services, Why, Process; lists keep their role in Safari; heading-order guarantee (INS-0007).
- 2026-12-10 T-13 done by Builder-006: ESLint + better-tailwindcss `no-unknown-classes` in `npm test`, own classes allowed per component; removed three unused class names (INS-0008).
- 2026-12-11 T-06 done by Builder-007: FAQ (native `<details>`) and contact block; the form checks name and email, says "not connected yet" until T-11, and works without JavaScript (INS-0009).
- 2026-12-12 T-07 done by Builder-008: `/privacy` (six ruled rows, draft words for the owner, Q-0002) and a 404 page; Cloudflare shows our 404 only after P-0002 (INS-0010).
- 2026-12-14 T-14 done by Builder-009: `not_found_handling: 404-page` in `wrangler.jsonc` (P-0002); wrangler answers `/nope` with our page (404); guarantee test (INS-0011).
- 2026-12-14 T-08 done by Builder-010: Playwright + axe browser checks in `npm test` (360 / 768 / 1280 px, one h1, square focus, screenshots) through `wrangler dev`; Lighthouse CI budgets on ready PRs (both pages score 100) (INS-0012).
- 2026-12-14 T-09 done by Builder-011: canonical + share tags, sitemap (no 404), robots.txt, icons and share image made by `npm run images` from the theme; Lighthouse 100 in all four (INS-0013).
- 2026-12-14 T-10 done by Builder-012: owner guide `docs/product/DOMAIN_SETUP.md` (GoDaddy check, Cloudflare Free onboarding, nameservers, dashboard custom domain, www redirect, Always Use HTTPS); guarantee that previews stay on; owner's clicks pending (INS-0014).
- 2026-12-15 T-12 done by Builder-013: Cloudflare Web Analytics beacon only on `main` builds with the owner's token (build variable), privacy row "Visitor counts" (draft, Q-0002), owner guide; T-11 skipped (Q-0001) (INS-0015).
- 2026-12-15 T-11 done by Builder-014 (owner: build now, inbox later): `/api/contact` (Origin, JSON, limits) + `contact-send.ts` (Turnstile siteverify, Resend via fetch, not-configured until keys and `CONTACT_TO` are saved); Turnstile on first focus; mailto fallback; guides; drafts Q-0003 and Q-0002 (INS-0016).
- 2026-12-16 Owner-requested fix by Builder-015: contact email hidden everywhere (D-0009); the owner connected the form to their inbox (Q-0001 answered) and a test message arrived.
- 2026-12-16 Owner-requested by Builder-016: required phone field with country code (243 countries, India first) and colour flag; same 10-digit-for-India rule on page and server (D-0010).
- 2026-12-16 Owner-requested by Builder-017: phone box takes digits only, up to the chosen country's length; pasted +91 and home prefix cleaned (D-0010 update).
- 2026-12-16 Owner-requested by Builder-018: hero logo lines draw bottom to top (`--draw-direction` in the theme; guarantee `logo-draws-upward`).
- 2026-12-16 Owner-requested by Builder-019: hero background lines travel left to right only (no columns), six at once instead of four (guarantee `hero-lines-left-to-right`).
