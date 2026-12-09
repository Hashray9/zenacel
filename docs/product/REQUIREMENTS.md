# Requirements: the Zenacel website (version 1)

Agreed with the owner on 2026-12-09 (Architect-001). Look, copy and motion:
`DESIGN.md` (D-0004). Stack: D-0003. Plan: D-0006.

## What it is
A one-page website for Zenacel Technologies, a software studio. It says what
Zenacel builds (custom software, AI agents, automation, support), why to choose
it (fast, reliable, yours), how a project runs (call, plan, build, support),
answers common questions, and makes it easy to get in touch. Black and white,
sharp corners, plain English; the logo draws itself in the hero.

## Who visits
Business owners and managers whose spreadsheets or off-the-shelf software no
longer fit. Mostly on phones and laptops; any country, English only.

## What they do (main flows)
1. Read what Zenacel does and its four services.
2. Read the three principles and the four-step process.
3. Open answers to common questions (FAQ).
4. Send a message through the contact form (name, email, what they need) or
   email directly.
5. Read the privacy note to see what happens to their message.

## Must-haves for version 1
- Every section in `DESIGN.md` except **Work** (hidden until real projects
  exist), with the hero headline **"Software built around your business."**
  (D-0007).
- A `/privacy` page in plain English (India's DPDP Act, D-0002), linked from
  the footer and next to the form's Send button; a `404` page in the same style.
- Contact form with clear errors; it sends to the owner's inbox once Q-0001
  is answered (until then it says it is not connected yet).
- Fast and accessible: works at 360 px wide, keyboard friendly, respects
  reduced motion, under 50 KB of JavaScript.
- Hosted free on Cloudflare at **zenacel.com** (owned, registered at GoDaddy;
  D-0008), with a preview link for every change.
- Search and sharing basics: titles, descriptions, sitemap, favicons, share image.
- Visitor stats without cookies (Cloudflare Web Analytics).

## Not in version 1
Work/case-study section, blog, other languages, log-in area, any mention of
Zenacel's own products or hardware, LinkedIn link (no page yet).

## Open
- **Q-0001:** which inbox receives contact-form messages (no email on
  zenacel.com yet). Needed before T-11 and before launch.
- Deadline: none fixed.
