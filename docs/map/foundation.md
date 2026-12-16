# Foundation: build, theme, fonts, hosting, guards

*Last updated: 2026-12-15, Builder-014 (T-11: one route runs per request; deploy config in dist/server). Before: 2026-12-15, Builder-013 (T-12: `env.schema` build values). Before: 2026-12-14, Builder-012 (T-10: zenacel.com attached in the dashboard; previews guarded). Before: 2026-12-14, Builder-011 (T-09: `site` address, sitemap, `public/`).* Back to the [map](README.md).

## What it is
The base every section stands on: Astro builds static HTML from `src/`,
Tailwind turns the theme tokens into classes, the two fonts are bundled with
the site, and Cloudflare serves the result. Version 1 shows one plain page
(the hero statement). `npm test` guards the design: every word from one
content file, every design value from the theme, no rounded corners.

## How it works
```mermaid
flowchart LR
  T[src/styles/theme.css<br/>every design value] --> TW[Tailwind v4<br/>Vite plugin]
  C[src/content/site.ts<br/>every word] --> P[src/pages/index.astro]
  L[src/layouts/BaseLayout.astro<br/>head, fonts, theme] --> P
  F[@fontsource/inter, /lekton<br/>in node_modules] -->|Astro Fonts API,<br/>5 Latin files| L
  TW --> B[astro build]
  P --> B
  B --> D[dist/client<br/>static files]
  D --> G[tests/guarantees<br/>page text, radius]
  C --> G
  S[Stylelint + project rules] -. refuse raw values .-> P
  D -->|wrangler deploy<br/>Workers Builds| CF[Cloudflare Worker 'zenacel'<br/>live + preview per PR]
  Z[zenacel.com DNS on Cloudflare<br/>registered at GoDaddy] -->|custom domain,<br/>added in the dashboard| CF
```

## Connects to
- Every future section (T-03 to T-07) uses `BaseLayout.astro`, theme classes
  and `src/content/site.ts`.
- `npm test` runs `astro check`, Prettier and `astro build` (`stackSteps` in
  `scripts/project.config.mjs`).
- Hosting set-up for the owner: `docs/product/CLOUDFLARE_SETUP.md`.
- `astro.config.mjs` holds `site: https://zenacel.com` and the sitemap
  integration; `public/` holds generated icons and the share image
  ([search and sharing](search-sharing.md)).
- `astro.config.mjs` `env.schema` declares two build-time values,
  `CF_WEB_ANALYTICS_TOKEN` and `WORKERS_CI_BRANCH` ([visitor stats](visitor-stats.md)),
  and the contact form's keys (T-11, [FAQ and contact](faq-contact.md)).
- Since T-11 the build is a **server build**: every page is still built ahead
  (static files in `dist/client`), and one route, `/api/contact`, runs on
  Cloudflare per request (`dist/server/entry.mjs`). The deploy config is
  `dist/server/wrangler.json`; `.wrangler/deploy/config.json` points to it.
- `npm test` also runs Stylelint and the unknown-class check (ESLint, before
  the build) and the guarantee tests in `tests/guarantees/` (after it: some
  read `dist/client`), then the browser checks (Playwright, T-08,
  [quality checks](quality-checks.md)).

## Rules that must not break
1. Design values only in `theme.css` (CLAUDE.md rule 1). Tailwind's default
   colours, radii, fonts, shadows and breakpoints are removed there, so a
   class like `text-red-500`, `rounded-lg` or `shadow` produces nothing.
2. Breakpoints are **desktop first**: use `max-md:` (960 px or narrower) and
   `max-sm:` (640 px or narrower), matching `DESIGN.md` §5.
3. Fonts never come from a font server at build time: only the pinned
   `@fontsource` files listed in `astro.config.mjs`.
4. `wrangler.jsonc` `name` stays `zenacel` (the Cloudflare Worker's name).
5. Every visible or spoken text on a built page is exactly one string of
   `src/content/site.ts`; render each string as its own text node (the "→"
   is `site.arrow` in its own `aria-hidden` span). INS-0004.
6. Every content string appears word for word in `DESIGN.md` (or the
   reference page for labels DESIGN.md does not give). Copy changes start in
   DESIGN.md, with the owner (D-0004).
7. Outside `theme.css`, CSS uses only theme variables: no raw units,
   colours, gradients, radii or shadows (Stylelint). Tailwind's default
   text, leading, tracking, container, ease, animate, blur, perspective and
   aspect scales are removed too.
8. Tailwind reads class names from `src/` only (`source(none)` + `@source`
   in `theme.css`); the built CSS is tested for arbitrary-value classes and
   for animations other than transform, opacity, stroke-dashoffset (INS-0005).
9. Every class in `src/` produces CSS: a theme class, or a component's own
   class used only in the file whose `<style>` block styles it. ESLint with
   `eslint-plugin-better-tailwindcss` checks it (`eslint.config.mjs`,
   `tests/guarantees/unknown-classes.test.mjs`, INS-0008).
10. zenacel.com is attached to the Worker **in the Cloudflare dashboard**
    (`docs/product/DOMAIN_SETUP.md`), not with `routes` in `wrangler.jsonc`:
    with routes, Wrangler turns `workers.dev` and PR previews off unless
    `workers_dev` and `preview_urls` say `true` (`tests/guarantees/hosting.test.mjs`, INS-0014).

## Edge cases and how they are handled
| Case | What happens | Where |
| --- | --- | --- |
| Network blocked during the build | Fonts still bundle (local files); only Wrangler's optional location lookup logs an error and falls back | `astro.config.mjs` |
| A font file missing (package changed) | The build fails, not silently ships without it | Astro local font provider |
| Visitor has a larger default font size | Sizes are in rem, so text and spacing grow with it | `theme.css` |
| Visitor prefers reduced motion | Smooth scrolling is off | `theme.css` base layer |
| A component types a word directly | `npm test` fails: "Text not in src/content/site.ts" | `tests/guarantees/page-text-from-content.test.mjs` |
| A default Tailwind class (`text-xl`, `shadow-lg`) or a typo | `npm test` fails: "Unknown class detected" | `eslint.config.mjs` (P-0001) |
| A class name kept for a script or a test hook, with no CSS | Reported too: use a `data-` attribute instead (as `data-hero`, `data-dot-grid`) | INS-0008 |
| A class built at run time (`el.classList.add(name)` with a variable) | Not checked: the check reads written class strings only | INS-0008 |
| A character outside Latin (e.g. the "→" arrow) | Shown in the fallback font; check in T-03 when the line link arrives | `astro.config.mjs` |
| zenacel.com before the owner's clicks | Shows GoDaddy's parking page; the site is at its `.workers.dev` address | `DOMAIN_SETUP.md` |
| `www.zenacel.com` | A proxied placeholder record and Cloudflare's "Redirect from WWW to root" rule send it to `https://zenacel.com` (301) | `DOMAIN_SETUP.md` step 5 |
| `http://` addresses | "Always Use HTTPS" sends them to `https://` | `DOMAIN_SETUP.md` step 6 |

## Decisions made while building
| Date | Decision | Why | Source |
| --- | --- | --- | --- |
| 2026-12-09 | TypeScript 6, not 7 | `@astrojs/check` 0.9.12 accepts only TypeScript 5 or 6 | npm peer dependencies |
| 2026-12-09 | Fonts from `@fontsource` packages with Astro's `local` provider, Latin files only | The Google provider fetched at build time and silently shipped no fonts when blocked; the `npm` provider preloaded 21 files (every alphabet) | INS-0003 |
| 2026-12-09 | Preload only Inter 400 and 500 | The first screen uses those two; about 48 KB | `BaseLayout.astro` |
| 2026-12-09 | Adapter with `imageService: 'passthrough'` and `session: false` | The defaults add a Cloudflare Images binding and a KV store the site does not use | INS-0003 |
| 2026-12-09 | Sizes in rem (DESIGN.md px ÷ 16) | Same look at the default size; respects the visitor's font setting | `theme.css` comments give the px |
| 2026-12-09 | `src/content/site.ts` starts now with the hero words only | Keeps rule 2 true from day one; T-02 adds the rest | `CLAUDE.md` rule 2 |
| 2026-12-09 | `tsconfig.json` and `wrangler.jsonc` added to protected paths | One holds "TypeScript strict", the other controls the live deploy | `scripts/project.config.mjs` |
| 2026-12-09 | `.nvmrc` = 22.23.4 exactly | Astro 7.4's minimum; nvm and Cloudflare read it | D-0003 |
| 2026-12-09 | Tests use Node's own runner (`node --test`) and parse5, no test framework | Enough for file and HTML checks; Playwright arrives in T-08 | INS-0004 |
| 2026-12-09 | Content strings may come from the reference page when DESIGN.md has no wording (screen-reader labels, the form error) | DESIGN.md is silent there; the reference is the visual spec | `DESIGN.md` header, INS-0004 |
| 2026-12-09 | Stylelint core rules only (no strict-value plugin) | Core rules cover colours, units, radii, shadows | INS-0004 |
| 2026-12-10 | Tailwind `source(none)` + `@source '../'` + `@source not inline('transition')` | It was shipping example classes from tests/ and a colour-animating `.transition` rule | INS-0005 |
| 2026-12-10 | Unknown-class check allows a component's own classes per file, read from its `<style>` blocks, with no hand-kept list | A shared allow-list would go stale and let `mark-line` be used anywhere | P-0001, INS-0008 |
| 2026-12-10 | ESLint runs this one rule only (no recommended rule sets) | P-0001 asked for one check; more rules mean noise in every PR | P-0001 |
| 2026-12-09 | Numeric spacing (`p-4`, `gap-2`) kept | DESIGN.md does not name every small gap; multiples of 4 px stay a theme scale | `theme.css` |
| 2026-12-14 | Domain attached in the Cloudflare dashboard, not in `wrangler.jsonc` | Wrangler 4.172 turns `workers.dev` (and previews) off by default once routes exist; the dashboard way leaves deploys untouched (Wrangler only publishes routes it is given) | INS-0014 |
| 2026-12-14 | `www` redirects to the bare domain, not the other way round | Canonical addresses are `https://zenacel.com/...` (T-09) | `search-sharing.md` |
| 2026-12-15 | Guarantees find the deploy config through `.wrangler/deploy/config.json`, not a fixed path | The server build moved it to `dist/server/`; the pointer file is what `wrangler deploy` reads (two guarantee lines changed: owner approval) | INS-0016 |

## Watch out (cost, speed, size)
- Fonts: 5 files, about 90 KB in total, 2 preloaded. Adding a weight adds
  about 24 KB (Inter) or 9 KB (Lekton).
- Page JavaScript: none yet. Budget under 50 KB (rule 3).
- Cloudflare free builds: 3,000 minutes a month, one at a time.

## Code and detail
- `astro.config.mjs`, `wrangler.jsonc`, `tsconfig.json`, `.prettierrc.json`
- `src/styles/theme.css`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/content/site.ts`
- `stylelint.config.mjs`, `eslint.config.mjs`, `tests/guarantees/*.test.mjs`
- `DESIGN.md` §3–§5, §7 · D-0003, D-0004, D-0007 · INS-0001, INS-0003, INS-0004, INS-0008 · P-0001
