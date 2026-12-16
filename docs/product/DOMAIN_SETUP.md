# Domain set-up: show the website at zenacel.com

**What it is:** today the site lives at a Cloudflare address ending in
`.workers.dev`. This guide makes **zenacel.com** show it, with the padlock
(HTTPS). Your domain stays registered at GoDaddy (you keep paying the yearly
renewal there); only the "phone book" for the domain (its DNS) moves to
Cloudflare, which is free.

**Cost:** free. Cloudflare's Free plan is enough. If Cloudflare or GoDaddy
offers a paid plan, "Premium DNS" or "domain protection" along the way,
decline it: nothing here needs it.

**Time:** about 10 minutes of clicks, then a wait (usually under an hour,
at most 24 hours) while the internet learns about the change, then 5 more
minutes.

**Secrets:** none. You will copy two Cloudflare **nameserver** names (they
look like `anna.ns.cloudflare.com`); they are public, not passwords.

**Before you start:** the site must already be on Cloudflare
(`CLOUDFLARE_SETUP.md` done: you have a Worker called **zenacel** and its
`.workers.dev` address opens the site). Open two browser tabs: GoDaddy
(<https://dcc.godaddy.com/control/portfolio>) and Cloudflare
(<https://dash.cloudflare.com>), both logged in.

## 1. Look at GoDaddy first (2 minutes, nothing changes yet)
1. In GoDaddy's **Domain Portfolio**, click **zenacel.com**, then the **DNS**
   tab (in some accounts: **Manage DNS**).
2. Look at the list of records and note anything of type **MX** (email) or
   **TXT** that you set up yourself. We expect none (no email is set up yet,
   D-0008). If you see MX records, stop here and tell the Control Room: they
   must be copied to Cloudflare first, or email to the domain would stop.
   GoDaddy's own "Parked" records (type **A** with the value **Parked**, a
   **CNAME** named **www**, records named `_domainconnect`) are normal; you
   will remove their copies in Cloudflare in step 2.
3. Still on that page, find **DNSSEC** (a section or a tab). If it says **On**,
   turn it **off**, confirm, and **wait one day** before step 3. (With DNSSEC
   on, changing nameservers makes the site unreachable for a while.) If it is
   off or not shown, carry on.
4. On the domain's page, check **Forwarding**: if a forwarding is set, delete
   it.

## 2. Add zenacel.com to Cloudflare (3 minutes)
1. In Cloudflare's left menu, open **Domains** (in some accounts: **Websites**)
   and click **Onboard a domain** (or **Add a domain**).
2. Type `zenacel.com` (no `www`, no `https://`). Leave **Quick scan for DNS
   records** selected. Click **Continue**.
3. Choose the **Free** plan (scroll to the bottom) and click **Continue**.
4. Cloudflare shows the DNS records it found. **Delete** these copies of
   GoDaddy's parking records (the **Delete** or trash icon on each row):
   - the **A** record(s) whose name is `zenacel.com` (or `@`),
   - the **CNAME** whose name is `www`,
   - any record whose name starts with `_domainconnect`.
   Keep anything you noted yourself in step 1.2, every record another
   service added (for example Resend's `send` / `resend._domainkey`), and
   anything for another project (for example a **Tunnel**). A **CNAME**
   `www` → `zenacel.com` that is **Proxied** (orange cloud) can stay: it does
   the job of step 5.2, so skip that step. Click **Continue to
   activation** (or **Continue**).
5. Cloudflare shows **two nameservers**, for example `anna.ns.cloudflare.com`
   and `bob.ns.cloudflare.com` (yours have other names). Keep this tab open.

## 3. Point GoDaddy to Cloudflare (2 minutes)
1. In GoDaddy, on zenacel.com's **DNS** page, open the **Nameservers** tab
   (or section) and click **Change nameservers**.
2. Choose **I'll use my own nameservers** (wording may be "Enter my own
   nameservers").
3. Paste Cloudflare's first nameserver in the first box and the second in the
   second box. If there are more boxes with old values, empty them: only the
   two Cloudflare names may remain.
4. Click **Save**, then confirm the warning (**Continue** / **Yes, I
   consent**). GoDaddy may ask for a code it sends you: that is normal.
5. Back in Cloudflare, click **Check nameservers now** (if shown). You will
   get an email from Cloudflare saying **zenacel.com is now active** when it
   is done. Usually under an hour; at most 24 hours. Until then the old
   parking page may still show at zenacel.com: that is fine.

## 4. Attach the domain to the website (2 minutes, after the "active" email)
1. In Cloudflare, open **Compute** → **Workers & Pages** and click the
   **zenacel** Worker.
2. Open **Settings** → **Domains & Routes** → **+ Add** → **Custom domain**.
3. Type `zenacel.com` and click **Add domain**. Its status goes from
   **Initializing** to **Active** within a few minutes; Cloudflare makes the
   HTTPS certificate by itself.

Do not add the domain anywhere else (not in the code, not as a "Route"): a
Builder found that writing it into `wrangler.jsonc` can switch off the
preview links on PRs (INS-0014).

## 5. Send www.zenacel.com to zenacel.com (2 minutes)
People sometimes type `www.`; this sends them to the same site.
1. In Cloudflare, open **zenacel.com** (from **Domains**) → **DNS** →
   **Records**. If a **Proxied** `www` record already exists (a CNAME to
   `zenacel.com`, as GoDaddy leaves it), keep it and go to step 3.
   Otherwise click **Add record**.
2. **Type:** `AAAA`. **Name:** `www`. **IPv6 address:** `100::`.
   **Proxy status:** on (orange cloud, "Proxied"). Click **Save**.
   (`100::` is Cloudflare's documented "nowhere" address: the redirect below
   answers before anything is looked up.)
3. Open **Rules** → **Overview** → **Templates**, find **Redirect from WWW to
   root**, click it, and click **Deploy** (keep its settings: status 301,
   keep query strings).

## 6. Always use HTTPS (1 minute)
1. Still in **zenacel.com**, open **SSL/TLS** → **Edge Certificates**.
2. Turn **Always Use HTTPS** on.

## 7. What you should see
On your phone and your laptop:
- <https://zenacel.com> opens the website with a padlock.
- `http://zenacel.com` (without the "s") jumps to `https://zenacel.com`.
- `www.zenacel.com` jumps to `https://zenacel.com`.
- `zenacel.com/nope` shows **"Page not found"** with the header.
- Send the link `https://zenacel.com` to yourself in WhatsApp: the preview
  shows the black picture with "Software built around your business." (T-09).
  If an old preview without a picture appears, try a new chat: apps keep
  old previews for a while.
- PR preview links (Cloudflare's comment on each PR) still work, and so does
  the `.workers.dev` address.

## 8. If something goes wrong
- **"This site can't be reached" / DNS_PROBE_FINISHED_NXDOMAIN after the
  active email:** check step 4 (the custom domain must say **Active**).
- **The parking page still shows:** your nameserver change is still
  spreading; wait up to 24 hours. <https://www.whatsmydns.net> (search
  `zenacel.com`, type **NS**) shows whether the world sees Cloudflare's names.
- **"Custom domain could not be added … record already exists":** a leftover
  **A** or **CNAME** record for `zenacel.com` is still in **DNS** →
  **Records**: delete it and try step 4 again.
- **Too many redirects:** turn **Always Use HTTPS** off, tell the Control
  Room.
- **Undo everything:** in GoDaddy, **Nameservers** → **Change nameservers** →
  **GoDaddy default nameservers** → **Save**. The site stays reachable at its
  `.workers.dev` address throughout.
- Anything else: copy the error text (it contains no secrets) into a Control
  Room chat.

## Later (optional)
- **DNSSEC** (extra protection against forged answers, free): Cloudflare →
  zenacel.com → **DNS** → **Settings** → **Enable DNSSEC**, then copy the
  **DS record** it shows into GoDaddy's **DNSSEC** section. Do this only after
  the site works; a Builder can guide you.
- **Email at hello@zenacel.com** is a separate decision (Q-0001).
  Cloudflare's free **Email Routing** can forward it to an inbox you already
  have; T-11 or the Control Room sets that up once you answer.

*Written by Builder-012, 2026-12-14, from Cloudflare's docs (onboard a
domain, Workers custom domains, single redirects, DNSSEC) and GoDaddy's
nameserver help, read through search summaries; dashboards rename buttons
from time to time: if a label differs, look for the closest match.*
