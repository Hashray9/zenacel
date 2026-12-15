# Email sending set-up: Resend for the contact form

**What it is:** Resend is the service that turns a filled-in form into an
email in your inbox. The website hands it the message; Resend delivers it,
with "reply" going straight to the visitor.

**Cost:** free plan: 3,000 emails a month, at most 100 a day, one domain.
Far above what a contact form needs. No card needed. Paid plans start only if
you send more.

**Time:** about 10 minutes. **Needs:** `DOMAIN_SETUP.md` done (zenacel.com on
Cloudflare), so Resend can prove it may send as `@zenacel.com`.

**Secrets:** one **API key** (starts with `re_`). It is private: you save it
as a *Secret* in Cloudflare and **never paste it into a chat, an email or
the repository**.

**The inbox is a separate choice (Q-0001).** You can do steps 1 to 4 now and
step 5 whenever you decide where messages should arrive. Until step 5, the
form keeps saying "not connected yet".

## 1. Make an account (2 minutes)
1. Open <https://resend.com/signup> and sign up (email and password, or
   GitHub). Confirm the email Resend sends you.

## 2. Add zenacel.com (4 minutes)
1. In Resend, open **Domains** → **Add domain**. Type `zenacel.com`. Choose
   the region nearest to you (for India: **Tokyo** or **Singapore** if
   offered; any works). Click **Add**.
2. Resend lists a few DNS records (TXT and MX for a `send` subdomain, a
   DKIM TXT record). If it offers **Sign in to Cloudflare** / **Auto
   configure**, use it: it adds them for you. Otherwise, for each record: in
   Cloudflare open **zenacel.com** → **DNS** → **Records** → **Add record**,
   copy **Type**, **Name** and **Value** exactly, set **Proxy status** to
   **DNS only** (grey cloud) where Cloudflare asks, and **Save**.
3. Back in Resend, click **Verify DNS records**. The domain turns
   **Verified** within minutes (at most a few hours).

These records only allow sending from `@zenacel.com`; they do not change
the website or any inbox.

## 3. Make the API key (1 minute)
1. In Resend, open **API Keys** → **Create API key**.
2. **Name:** `zenacel website`. **Permission:** **Sending access**.
   **Domain:** `zenacel.com`. Click **Add** / **Create**.
3. Resend shows the key **once**. Leave the page open for step 4.

## 4. Save the key and the sender in Cloudflare (2 minutes)
In Cloudflare: **Compute** → **Workers & Pages** → **zenacel** →
**Settings** → **Variables and Secrets** (runtime, not under Build) →
**Add**, twice. Choose **Type: Secret** both times (a Text variable is wiped
by the next deploy):

| Variable name | Value |
| --- | --- |
| `RESEND_API_KEY` | the key from step 3 |
| `CONTACT_FROM` | `Zenacel website <form@zenacel.com>` (any name before `@zenacel.com` works; it needs no mailbox) |

Click **Deploy** / **Save**. Then close Resend's key page: you will not need
the key again.

## 5. Save the inbox (1 minute, when you have decided: Q-0001)
Same place, **Add**, **Type: Secret**:

| Variable name | Value |
| --- | --- |
| `CONTACT_TO` | the email address that should receive messages |

Save. Then tell the Control Room `answer Q-0001: <which inbox>` (say which
inbox, you need not type its address), so the site's text (the large
hello@zenacel.com) can be checked too.

## 6. What you should see
Once `TURNSTILE_SETUP.md` and steps 1 to 5 are done and a new build ran:
1. Open the live site on your phone, fill the form with your own details and
   a test sentence, tap **Send**.
2. The message next to Send says your message has been sent.
3. Within a minute an email arrives at the inbox from "Zenacel website",
   with the name, email and message. Press **Reply**: it goes to the address
   typed in the form.
4. In Resend, **Emails** lists it as **Delivered**.

## 7. If something goes wrong
- **"Could not be sent":** in Resend, **Emails** or **Logs** shows why (for
  example the domain is not verified yet). Check the variable names, all
  **Secret** type, spelled exactly.
- **Still "not connected yet":** one of `TURNSTILE_SITE_KEY`,
  `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO` is
  missing, or no build ran since the site key was added.
- **The email lands in spam:** mark it "not spam" once; check the domain is
  **Verified** in Resend.
- **A key leaked** (pasted somewhere by mistake): in Resend, **API Keys** →
  delete it, make a new one, replace `RESEND_API_KEY`.

*Written by Builder-014, 2026-12-15, from Resend's docs (quotas, sending API,
domains), read through search summaries; dashboards rename buttons from time
to time: if a label differs, look for the closest match.*
