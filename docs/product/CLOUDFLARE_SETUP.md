# Cloudflare set-up: put the website online, with a preview link for every PR

**What it is:** Cloudflare hosts the website. Once connected to the GitHub
repository, it builds the site after every change: `main` becomes the live
site, and every pull request (PR) gets its own private-looking preview link
that you can open on your phone.

**Cost:** free. The free plan includes 3,000 build minutes a month and one
build at a time; one build of this site takes about a minute. No card needed.

**Time:** about 10 minutes. **Secrets:** none for this step. (If Cloudflare
ever shows you a key or token, do not paste it into a chat; T-11 will tell you
where it goes.)

## 1. Make a free account (skip if you have one)
1. Open <https://dash.cloudflare.com/sign-up>.
2. Enter your email and a password, then confirm the email Cloudflare sends.
3. You land on the Cloudflare dashboard (the main screen after logging in).

## 2. Connect the repository
1. In the left menu, open **Compute** → **Workers & Pages** (in some accounts
   it is just **Workers & Pages**).
2. Click **Create application**.
3. Next to **Import a repository**, click **Get started**.
4. Choose **GitHub**. GitHub opens and asks you to install the
   **Cloudflare Workers and Pages** app. Choose your account, pick
   **Only select repositories**, select **zenacel**, and click **Install**.
   (This lets Cloudflare read the code and comment on PRs; nothing else.)
5. Back in Cloudflare, pick the **zenacel** repository and click **Next** /
   **Connect**.

## 3. Fill in the build settings
Type these exactly:

| Field | Value |
| --- | --- |
| Project name (the Worker's name) | `zenacel` (must match `name` in `wrangler.jsonc`, or the build fails) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (the default) |
| Root directory | leave empty (`/`) |

Then open **Advanced settings** (or **Build settings**, if shown):
- Turn **on** **Builds for non-production branches**. This is what gives
  every PR a preview link.
- **Non-production branch deploy command:** leave the default,
  `npx wrangler versions upload`.
- **Build variables:** add `NODE_VERSION` = `22.23.4` only if the first
  build fails with a message about the Node version (the build normally reads
  it from the repo's `.nvmrc`).

Click **Save and deploy** (or **Deploy**).

## 4. What you should see
- A build log runs for about a minute and ends with a green tick.
- The live site appears at an address like
  `https://zenacel.<your-account-name>.workers.dev`. Open it: a black page
  with a small grey line of text and the large white words
  **"Software built around your business."**
- On the next PR in GitHub, a comment from Cloudflare appears with a
  **Preview URL**. Open it on your phone to check each change before it
  merges.

## 5. If something goes wrong
- **Build failed, "name mismatch" or similar:** the project name is not
  `zenacel`. Rename it in the Worker's **Settings**, or tell a Builder.
- **No preview comment on PRs:** check that **Builds for non-production
  branches** is on (Worker → **Settings** → **Build**).
- **Anything else:** copy the last 20 lines of the build log (they contain no
  secrets) into a Control Room chat.

## Later
- T-10 moves zenacel.com here: follow `DOMAIN_SETUP.md`.
- T-11 adds the contact form's keys in this Worker's **Settings** →
  **Variables and Secrets**, never in the repo or a chat.

*Written by Builder-001, 2026-12-09, from Cloudflare's docs (Workers Builds,
limits and pricing). The dashboard's labels change from time to time: if a
button has a different name, look for the closest match.*
