---
id: D-0003
title: Tech stack - Astro 7, Tailwind CSS v4, no UI framework, native animation, Cloudflare
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
| Area | Choice |
| --- | --- |
| Framework | **Astro 7**, static output, TypeScript strict |
| UI framework | **None** (no React/Vue/Svelte): `.astro` components plus small `<script>` tags |
| Styling | **Tailwind CSS v4**. Every design value from `DESIGN.md` lives in one `@theme` file; no arbitrary values (`text-[#...]`, `py-[130px]`) in components; radius tokens are all 0 |
| Animation | **Native CSS and canvas, no library**: SVG `stroke-dashoffset` for the logo drawing, a canvas for the hero dot grid; only `transform`, `opacity`, `stroke-dashoffset` animate; `prefers-reduced-motion` respected |
| Icons | **Astro's built-in SVG import** for the logo; if icons are ever needed, `astro-icon` + Lucide (zero JavaScript) |
| Fonts | **Astro Fonts API**, Inter and Lekton self-hosted, only the weights used |
| Hosting | **Cloudflare** (Workers static assets), preview link per PR |
| Contact form | One small server route + **Cloudflare Turnstile** (spam) + **Resend** (email) |
| Analytics | **Cloudflare Web Analytics** (no cookies) |
| Checks | `astro check`, Prettier (+ Astro and Tailwind plugins), Playwright screenshots at 360 / 768 / 1280 px, axe accessibility, Lighthouse CI budgets |
| SEO | `@astrojs/sitemap`, meta tags, one Open Graph image |

## Why
- The owner asked for Astro ("I want to use astro for building the website").
- The owner chose "Approve, but use Tailwind" over plain CSS (2026-12-09).
- The design (`DESIGN.md`) has two quiet animations and no icons, so no UI
  framework, animation library or smooth-scroll library is needed. Research:
  INS-0001.

## Consequences
- Rejected: GSAP (free licence can be revoked by Webflow), Lenis (against the
  "quiet motion" rule), Motion (not needed now; MIT, can be added later).
- Node.js must be at least the version Astro requires (22.23.4 for Astro
  7.4); the owner's laptop had 22.16 on 2026-12-09.
- All services are on free tiers; limits are tracked in
  `docs/product/SERVICES.md`.
