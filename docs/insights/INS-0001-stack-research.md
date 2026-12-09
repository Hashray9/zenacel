---
id: INS-0001
title: The website's design needs almost no libraries; Astro 7 + Tailwind v4 on Cloudflare, all free
author: Architect-001
date: 2026-12-09
depth: light
confidence: medium
session: local VS Code session (no transcript link)
related: D-0003
---

## Finding
`design/reference.html` has two animations (the logo drawing, the hero dot
grid) done in about 40 lines of CSS and JavaScript, and no icons ("→" and "+"
are text). A static Astro site with no UI framework and no animation library
covers it. Versions on npm, 2026-12-09: astro 7.4.14 (needs Node >= 22.23.4),
@astrojs/cloudflare 14.4.10, tailwindcss 4.3.5, astro-icon 1.2.0,
@lucide/astro 1.89.0, @playwright/test 1.65.2, @lhci/cli 0.16.1.

## What already exists (by name)
- **Astro** (astro.build): content-first framework, ships no JavaScript by
  default; Cloudflare acquired the company in January 2026, framework stays
  open source. MIT, free, mature. Recommendation: adopt.
- **Tailwind CSS v4**: utility CSS; design tokens live in a CSS `@theme`
  block. MIT, free, very mature. Adopted by the owner's choice; forbid
  arbitrary values so the theme stays the single source.
- **Motion** (motion.dev): MIT animation library. Not needed for two quiet
  animations; copy the idea later if the design grows. Avoid for now.
- **GSAP**: free since Webflow's acquisition, but the free licence can be
  revoked and forbids use in tools that compete with Webflow. Avoid.
- **Lenis**: smooth-scroll library common on studio sites; goes against the
  "quiet motion" rule. Avoid.
- **astro-icon + Lucide / Iconify**: inline SVG icons with zero JavaScript.
  Reuse later if icons are needed.
- **Cloudflare Workers static assets**: free, unlimited static requests,
  commercial use allowed, preview per PR; Cloudflare now points new static
  sites here rather than Pages. Adopt.
- **Turnstile + Resend**: free spam protection; Resend's free plan is 3,000
  emails a month and 100 a day (official docs). Adopt for the contact form.

## Why it matters for us
Fewer libraries means a lighter page, fewer updates and no licence risk. The
only real choice was styling (plain CSS vs Tailwind); the owner picked
Tailwind.

## Questions I asked myself
- Correctness: does the reference need any library? No: CSS keyframes, SVG and canvas.
- User reality: visitors on phones and slow networks: keep JavaScript under 50 KB, self-host fonts.
- Prior art: listed above.
- Cost: everything free; Resend's daily cap of 100 is the first limit to watch.
- Boundaries: no UI framework; the contact form is the only server code.
- Risk: the owner's laptop Node (22.16) is older than Astro 7.4 needs.

## Sources
- [Astro joins Cloudflare](https://blog.cloudflare.com/astro-joins-cloudflare/) (2026-01)
- [Heise: Astro 6.0](https://heise.de/-11207142), [Astro blog](https://astro.build/blog)
- [Astro Fonts API](https://docs.astro.build/en/reference/font-provider-reference/)
- [GSAP vs Motion (motion.dev, has a commercial interest)](https://motion.dev/docs/gsap-vs-motion), [Webflow: GSAP free](https://webflow.com/blog/gsap-becomes-free)
- [Cloudflare Workers vs Pages compatibility](https://developers.cloudflare.com/workers/static-assets/compatibility-matrix)
- [Resend pricing](https://resend.com/docs/knowledge-base/what-is-resend-pricing)
- [Lucide for Astro](https://lucide.dev/guide/astro), [astro-icon](https://npmjs.com/package/astro-icon)
- Unverified: Cloudflare's free build limits; whether TypeScript 7 works with `astro check` (use the version Astro's starter pins).
