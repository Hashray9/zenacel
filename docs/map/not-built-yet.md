# Not built yet

*Last updated: 2026-12-09, Builder-001 (T-01 built: foundation moved to its own page). Before: 2026-12-09, Architect-001 (first plan).*

The foundation exists (T-01, [foundation](foundation.md)): one plain page. Planned parts and where they plug in:

| Part | Task | Where it will live | Notes |
| --- | --- | --- | --- |
| Content file, guards | T-02 | `src/content/` | every word from `DESIGN.md` §7 |
| Header, footer, line link | T-03 | `src/components/` | |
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
