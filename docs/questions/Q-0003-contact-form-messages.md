---
id: Q-0003
title: Are these three contact-form messages right?
author: Builder-014
date: 2026-12-15
status: answered
answered: 2026-12-15
session: https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq
---

## Question
Once the form can send (T-11, after the keys and inbox are saved), it shows
one of three new messages next to Send. Are these the words you want?
- While sending: "Sending your message..."
- When sent: "Thank you. Your message has been sent, and we will reply by email."
- When sending fails: "Your message could not be sent. Please try again or email us at hello@zenacel.com."

## Recommended answer
**Keep them as written.** They follow the reference page ("Thank you."), say
what happens next, and give the email address as a way out when something
fails.

## Other options
- Promise a reply time in the "sent" message (for example "within one working
  day"): only if you can always keep it.
- Shorter: "Thank you. We will reply by email."

## What we do until answered
The page ships with these drafts, marked in `DESIGN.md` §7. Visitors see them
only after the keys and inbox are saved in Cloudflare; until then the form
says "The form is not connected yet. Please email us at hello@zenacel.com."

## Answer
Owner, 2026-12-15 (this session): sent back "q0003: Your message could not be sent. Please try again or email us at hello@zenacel.com." and, asked what to record, chose **"Approve all three (Recommended)"**: keep all three messages as drafted.
