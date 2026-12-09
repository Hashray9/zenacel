# Services and accounts

Every outside service the project uses: what for, what it costs, who holds the
account, and where its keys live. **Keys and passwords never go in the repo or
in a chat.** Builders add a line when a task needs a new service and write its
step-by-step guide (`docs/product/<SERVICE>_SETUP.md`).

| Service | What for | Free tier / cost | Account holder | Where keys live | Guide | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GitHub | code, CI, PRs | free (private repo) | owner | none needed (Claude GitHub App) | `docs/automation/SETUP.md` | done |
| Claude Code | agents, routines | owner's plan | owner | none | `docs/automation/SETUP.md` | done |
