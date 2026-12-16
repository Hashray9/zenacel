# Spam check set-up: Cloudflare Turnstile for the contact form

**What it is:** Turnstile is Cloudflare's free check that a real person, not
a program, sends the contact form. Most visitors never see it; now and then
it shows a small box to tick. Without it, the form would fill your inbox
with spam.

**Cost:** free (Turnstile's free plan covers far more than this site needs).
**Time:** about 5 minutes. **Best done after** `DOMAIN_SETUP.md`.

**Secrets:** Turnstile gives two codes:
- the **site key** is public (it goes into the page): saved as a *build
  variable*;
- the **secret key** is private: saved as a *Secret* in Cloudflare, **never
  pasted into a chat, an email or the repository**.

The form keeps saying "not connected yet" until this guide, `RESEND_SETUP.md`
and the inbox (Q-0001) are all done. Nothing breaks in between.

## 1. Make the widget (2 minutes)
1. Open <https://dash.cloudflare.com>. In the left menu, open
   **Application security** → **Turnstile** (in some accounts just
   **Turnstile**).
2. Click **Add widget**.
3. **Widget name:** `zenacel contact form`.
4. **Hostnames:** add `zenacel.com`, then add your site's `workers.dev`
   address without `https://` (for example `zenacel.yourname.workers.dev`),
   so PR previews can use the form too.
5. **Widget mode:** **Managed**. Leave the other options as they are. Click
   **Create**.
6. Cloudflare shows a **Site key** and a **Secret key**. Keep the page open.

## 2. Save the site key as a build variable (1 minute)
1. Open **Compute** → **Workers & Pages** → the **zenacel** Worker →
   **Settings** → **Build** → **Variables and secrets** → **Add**.
2. **Type:** Text. **Variable name:** `TURNSTILE_SITE_KEY`. **Value:** the
   **Site key**. **Save**.

## 3. Save the secret key as a Secret (1 minute)
1. Same Worker → **Settings** → **Variables and Secrets** (the runtime list,
   not under Build) → **Add**.
2. **Type:** **Secret** (not Text: a Text variable would be wiped by the next
   deploy). **Variable name:** `TURNSTILE_SECRET_KEY`. **Value:** the
   **Secret key**. Click **Deploy** / **Save**.

## 4. What you should see
Nothing changes yet on the page: the form still says "not connected yet"
until Resend and the inbox are set (`RESEND_SETUP.md`). After the next build,
the page's source contains `data-sitekey=` with your site key.

## 5. If something goes wrong
- **The form says "could not be sent" every time** (after everything is
  set): the hostname list in step 1.4 does not include the address you used;
  add it. Or the site key and secret key belong to different widgets.
- **Stop the spam check:** delete both values and redeploy; the form goes back
  to "not connected yet".

*Written by Builder-014, 2026-12-15, from Cloudflare's Turnstile docs
(get started, server-side validation), read through search summaries;
dashboards rename buttons from time to time: if a label differs, look for the
closest match.*
