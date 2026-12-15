# Services and accounts

Every outside service the project uses: what for, what it costs, who holds the
account, and where its keys live. **Keys and passwords never go in the repo or
in a chat.** Builders add a line when a task needs a new service and write its
step-by-step guide (`docs/product/<SERVICE>_SETUP.md`).

| Service | What for | Free tier / cost | Account holder | Where keys live | Guide | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GitHub | code, CI, PRs | free (private repo) | owner | none needed (Claude GitHub App) | `docs/automation/SETUP.md` | done |
| Claude Code | agents, routines | owner's plan | owner | none | `docs/automation/SETUP.md` | done |
| GoDaddy | registrar for zenacel.com | domain renewal (yearly, paid; already owned) | owner | GoDaddy account | `DOMAIN_SETUP.md` (T-10) | owned; guide ready, owner moves the nameservers |
| Cloudflare | hosting, previews, DNS for zenacel.com (`DOMAIN_SETUP.md`), Turnstile, Web Analytics (`WEB_ANALYTICS_SETUP.md`; token as build variable `CF_WEB_ANALYTICS_TOKEN`), Turnstile (`TURNSTILE_SETUP.md`; build variable `TURNSTILE_SITE_KEY`, secret `TURNSTILE_SECRET_KEY`) | free (static requests unlimited; builds: 3,000 minutes/month, one at a time) | owner | Cloudflare dashboard (secrets for T-11) | `CLOUDFLARE_SETUP.md` (T-01) | guide ready; owner connects the repo |
| Resend | sends contact-form emails | free: 3,000 emails/month, 100/day | owner | Cloudflare secrets `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO` | `RESEND_SETUP.md` (T-11) | guide ready; inbox (`CONTACT_TO`) waits for Q-0001 |
| Email inbox | receives messages for hello@zenacel.com | to decide (Q-0001; free forwarding recommended) | owner | n/a | Q-0001 | open |
