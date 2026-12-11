# Not built yet

*Last updated: 2026-12-11, Builder-007 (T-06 built: FAQ and contact form). Before: 2026-12-10, Builder-005 (T-05 built: sections). Before: 2026-12-10, Builder-004 (T-04 built: hero). Before: 2026-12-10, Builder-003 (T-03 built: header and footer).*

The foundation, guards ([foundation](foundation.md)), header and footer ([header-footer](header-footer.md)) the hero ([hero](hero.md)) and the What, Services, Why and Process rows ([sections](sections.md)) and the FAQ and contact form ([faq-contact](faq-contact.md)) exist. Planned parts and where they plug in:

| Part | Task | Where it will live | Notes |
| --- | --- | --- | --- |
| Privacy, 404 | T-07 | `src/pages/` | the link beside Send already points to `/privacy` |
| Browser and speed checks | T-08 | `tests/` | |
| SEO, favicons, share image | T-09 | `public/`, layout | |
| zenacel.com | T-10 | Cloudflare + GoDaddy | owner clicks |
| Contact sending | T-11 | `src/pages/api/contact.ts` | waits for Q-0001 |
| Visitor stats | T-12 | layout | |

**Paused / not in version 1:** the Work section (`DESIGN.md` §6 "Work"),
hidden until real projects exist; a LinkedIn link (D-0007); blog; other
languages.
