---
id: D-0009
title: Hide the contact email on the site until mail for zenacel.com is set up; the form is the way to reach us
date: 2026-12-16
status: agreed
source: Owner + Builder-015
---

## Decision
- `hello@zenacel.com` is not shown or linked anywhere on the site
  (`site.contact.showEmail: false`): not on the home page, the footer, the
  privacy page or in any form message.
- The contact form is the way to reach Zenacel. It sends to the owner's
  existing inbox through Resend (T-11), connected by the owner on
  2026-12-16 and tested (a test message arrived).
- Words that named the address change: the form's "not connected" and
  "could not be sent" messages, and the privacy rows "Your rights" and
  "Contact" (they now point to the contact form). The footer's Contact column
  links "Start a project" to the form.
- Browsers without JavaScript (the spam check needs it) see "Sending this
  form needs JavaScript turned on in your browser."; a plain post goes back
  to the form.

## Why
The owner: "hide contact email as of now, i set mx later on, no need as of
now". No mailbox exists at zenacel.com yet, so mail to that address would
bounce. Asked how visitors reach the owner meanwhile, the owner chose to
connect the form: "ok lets connect then guide me".

## Consequences
- To show the email again: set up mail for zenacel.com (MX records), set
  `showEmail: true`, and have the owner approve the wording (the privacy
  rows and messages may mention the address again).
- Q-0001 (which inbox) is answered in practice: the owner's existing inbox
  is saved as `CONTACT_TO` in Cloudflare; the address itself stays out of the
  repo.
- Guarantees: `tests/guarantees/hidden-email.test.mjs`, the email checks in
  `faq-contact` and `privacy-404` follow `showEmail`.
