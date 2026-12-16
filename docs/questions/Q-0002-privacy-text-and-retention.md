---
id: Q-0002
title: Is this privacy text right, and how long should we keep messages?
author: Builder-008
date: 2026-12-12
status: answered
answered: 2026-12-15
session: https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e
---

## Question
The `/privacy` page (T-07) says we keep a visitor's name, email and message for 12 months after our last message to them, and then delete them. Is 12 months what you want to promise?

## Recommended answer
**12 months.** Long enough to answer a follow-up question or return to a project, short enough to be a modest promise. India's DPDP Act asks that details are not kept longer than needed; it gives no fixed number for this kind of contact.

## Other options
- 6 months: stricter, less to manage.
- 24 months: if projects usually take long to start.
- Please also read the whole page text (in the PR body and `DESIGN.md` §7) and tell me any sentence that is not true for how you work: for example "we do not send marketing email", "we do not sell or share your details", or that you reply by email only.

## What we do until answered
The page ships with 12 months and the draft words. They are marked as a draft in `DESIGN.md` §7. Nothing links the form to real sending until T-11, so no real visitor data is collected under these words yet. The exact Rule 3 text of India's DPDP Rules 2025 could not be opened from this session (the site is blocked); the page follows the Act's notice themes (what is collected, why, how to withdraw, how to complain to the Data Protection Board). T-11 should check it against the Rules once more and name the spam-check and email services.

## Added since (Builder-013, 2026-12-15, T-12)
A new row, **Visitor counts**, says the site counts visits with Cloudflare Web Analytics: no cookies, nothing stored on the visitor's device, no following across websites, totals only. It is in `DESIGN.md` §7 with the other draft rows. Please read it with the rest; the beacon only runs once you save the token (`docs/product/WEB_ANALYTICS_SETUP.md`).

## Added since (Builder-014, 2026-12-15, T-11)
**Who sees it** now names the services: "Your message reaches us by email. Cloudflare Turnstile checks that a person, not a program, sent the form; to do this it looks at technical details of your browser and your IP address. Resend delivers the email to us. We do not sell your details or share them with anyone else." (`DESIGN.md` §7, draft.)

## Answer
Owner, 2026-12-15 (this session): sent back "Q-0002: the privacy page's \"Who sees it\" row now names Turnstile and Resend." and, asked what to record, chose **"Approve the whole page (Recommended)"**: all privacy text is true for how the owner works, including "Who sees it", "Visitor counts" and keeping messages for **12 months**.
