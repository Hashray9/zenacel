---
id: D-0002
title: Real data never enters the repo; privacy follows India's DPDP Act
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
- No real personal data, secrets or customer details in the repo. Tests,
  previews and examples use fake values only (`scripts/safety-allowlist.json`).
- The website follows **India's Digital Personal Data Protection (DPDP) Act**
  only. The contact form sends a visitor's name, email and message to the
  owner by email; the site does not store them in a database.
- `npm test` checks for emails, phone numbers (international and Indian
  mobile), secrets and Indian IDs (GSTIN, PAN).
- `zenacel.com` is an allowed email domain: the company's own public address
  (currently the placeholder `hello@zenacel.com`) appears on the site.

## Why
The owner chose "India only" when asked which country's privacy rules the
site should follow (2026-12-09).

## Consequences
- The site needs a short privacy note explaining what the contact form
  collects and why (to be written with the contact form task).
- If visitors from the EU become a target, revisit this decision (GDPR).
