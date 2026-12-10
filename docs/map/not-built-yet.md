# Not built yet

*Last updated: 2026-12-10, Builder-003 (T-03 built: header and footer). Before: 2026-12-09, Builder-002 (T-02 built). Before: 2026-12-09, Builder-001 (T-01 built).*

The foundation, guards ([foundation](foundation.md)), header and footer ([header-footer](header-footer.md)) exist: one page with the hero statement. Planned parts and where they plug in:

| Part | Task | Where it will live | Notes |
| --- | --- | --- | --- |
| Hero (logo drawing, dot grid) | T-04 | `src/components/`, `src/scripts/` | |
| What, Services, Why, Process | T-05 | `src/components/` | |
| FAQ, contact form (UI) | T-06 | `src/components/` | not sending until T-11 |
| Privacy, 404 | T-07 | `src/pages/` | |
| Browser and speed checks | T-08 | `tests/` | |
| SEO, favicons, share image | T-09 | `public/`, layout | |
| zenacel.com | T-10 | Cloudflare + GoDaddy | owner clicks |
| Contact sending | T-11 | `src/pages/api/contact.ts` | waits for Q-0001 |
| Visitor stats | T-12 | layout | |

**Paused / not in version 1:** the Work section (`DESIGN.md` §6 "Work"),
hidden until real projects exist; a LinkedIn link (D-0007); blog; other
languages.
