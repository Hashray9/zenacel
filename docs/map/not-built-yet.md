# Not built yet

*Last updated: 2026-12-10, Builder-005 (T-05 built: sections). Before: 2026-12-10, Builder-004 (T-04 built: hero). Before: 2026-12-10, Builder-003 (T-03 built: header and footer).*

The foundation, guards ([foundation](foundation.md)), header and footer ([header-footer](header-footer.md)) the hero ([hero](hero.md)) and the What, Services, Why and Process rows ([sections](sections.md)) exist. Planned parts and where they plug in:

| Part | Task | Where it will live | Notes |
| --- | --- | --- | --- |
| FAQ, contact form (UI) | T-06 | `src/components/` | use `SectionRow.astro` (INS-0007); not sending until T-11 |
| Privacy, 404 | T-07 | `src/pages/` | |
| Browser and speed checks | T-08 | `tests/` | |
| SEO, favicons, share image | T-09 | `public/`, layout | |
| zenacel.com | T-10 | Cloudflare + GoDaddy | owner clicks |
| Contact sending | T-11 | `src/pages/api/contact.ts` | waits for Q-0001 |
| Visitor stats | T-12 | layout | |

**Paused / not in version 1:** the Work section (`DESIGN.md` §6 "Work"),
hidden until real projects exist; a LinkedIn link (D-0007); blog; other
languages.
