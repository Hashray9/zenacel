# Visitor stats set-up: count visits with Cloudflare Web Analytics

**What it is:** a free Cloudflare page that shows how many people visit the
website, which pages they read, where they came from (for example a Google
search or a WhatsApp link) and their country. It uses **no cookies**, so the
site needs no cookie banner. You read the numbers in your Cloudflare
dashboard.

**Cost:** free. **Time:** about 5 minutes. **Best done after**
`DOMAIN_SETUP.md` (zenacel.com connected), but it works before too.

**Secrets:** none. Cloudflare gives you a **token**, a code like
`4f2b…` (32 letters and numbers). It is not a password (it ends up in the
public page), but it is simplest to keep it in Cloudflare only: you paste it
into one Cloudflare setting below, never into a chat or the repository.

## 1. Add the site to Web Analytics (2 minutes)
1. Open <https://dash.cloudflare.com>. In the left menu, open **Analytics &
   Logs** → **Web Analytics** (in some accounts it sits under **Analytics**).
2. Click **Add a site**.
3. **Hostname:** type `zenacel.com`. Click **Done** (or **Add**).
4. If Cloudflare asks how to set it up, or shows **Automatic setup** as
   **On**, choose **manual setup** / turn automatic setup **off**: the
   website adds the counting script itself, and both at once would count every
   visit twice.
5. Cloudflare shows a short piece of code (a "JS snippet"). Inside it, find
   `"token": "` followed by a long code and a closing `"`. **Copy only that
   code** (without the quotes).

## 2. Give the token to the website's build (2 minutes)
1. Open **Compute** → **Workers & Pages** → the **zenacel** Worker.
2. Open **Settings** → **Build** → **Variables and secrets** (labelled
   **Build variables** in some accounts) → **Add**.
3. **Type:** Text. **Variable name:** `CF_WEB_ANALYTICS_TOKEN` (exactly,
   capital letters). **Value:** paste the token. Click **Save**.
   Add it under **Build** settings, not under the Worker's runtime
   **Variables**: the website reads it only while it is being built.
4. Open **Deployments** and click **Retry build** / **Redeploy** on the
   newest production deployment, or simply wait for the next merged PR.

Only the live site (the `main` branch) gets the counting script. PR preview
links never count, so your own checking does not show up in the numbers.

## 3. What you should see
- About 10 minutes after the next live build, open the site on your phone a
  couple of times.
- In **Web Analytics**, click **zenacel.com**: **Visits** and **Page views**
  start to show (they can take a few minutes to appear).
- The privacy page has a row **Visitor counts** describing this (a draft for
  you to read, Q-0002).

## 4. If something goes wrong
- **No numbers after an hour:** check the variable name is exactly
  `CF_WEB_ANALYTICS_TOKEN` and that a production build ran after you saved
  it (**Deployments**, newest entry on `main`).
- **The build fails with "does not look like a site token":** the value has
  extra characters (quotes, spaces in the middle). Paste only the code.
- **Numbers look doubled:** automatic setup is still on (step 1.4): turn it
  off.
- **Stop counting:** delete the `CF_WEB_ANALYTICS_TOKEN` variable and
  redeploy; tell a Builder to remove the privacy row too.

*Written by Builder-013, 2026-12-15, from Cloudflare's docs (Web Analytics
get started and FAQ, Workers Builds configuration), read through search
summaries; dashboards rename buttons from time to time: if a label differs,
look for the closest match.*
