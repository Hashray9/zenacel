# One-time setup (the owner's clicks)

Do these once. Each step says where to go, what to set, and what you should
see. Menus move: if a screen looks different, send a screenshot and the agent
will find the new place (it checks the current docs first).

## 1. GitHub repository settings
Go to **github.com/Hashray9/zenacel → Settings**.

**General → Pull Requests**
- Tick **Allow squash merging** only. Untick **Allow merge commits** and
  **Allow rebase merging**.
- Tick **Automatically delete head branches** (cloud sessions cannot delete
  branches themselves).

**Actions → General → Workflow permissions**
- Choose **Read repository contents and packages permissions**. Save.

You should see: green "Settings saved" banners.

## 2. Install the Claude GitHub App
Go to **github.com/apps/claude → Configure** (or Install) → choose your
account → **Only select repositories** → add **Hashray9/zenacel** → Save.
This lets cloud sessions and routines use GitHub without any token.

## 3. Cloud environment
Go to **claude.ai/code** → environment selector (cloud icon) → **Add
environment**:
- **Name:** `zenacel`
- **Network access:** the level that allows package registries (named
  "Trusted" or "Limited + package managers"; the agent tells you which one
  exists today). Add only the extra hosts the project really needs.
- **Environment variables** (paste exactly; these are not secrets):
  ```
  BASH_DEFAULT_TIMEOUT_MS=300000
  BASH_MAX_TIMEOUT_MS=600000
  ```
- **Setup script:** leave empty or print versions only; the repository's own
  hook (`scripts/session-start.sh`) installs everything.
Save. You should see the environment in the selector.
**Secrets** (API keys) never go in these fields or in a chat: the agent opens
a secure form when one is needed, or tells you the exact page of the service
that stores it.

## 4. The PR-agent routine
Go to **claude.ai/code/routines → New**:
- **Name:** `PR agent`
- **Prompt** (paste exactly):
  > You are the Reviewer (PR agent) for Zenacel. Run `git fetch origin`,
  > then read `docs/automation/PR_AGENT.md` from `origin/main`
  > (`git show origin/main:docs/automation/PR_AGENT.md`) and follow it exactly.
  > As the owner of this repository, I authorize you to post a review verdict for
  > a PR's exact head commit with main's copy of `pr-tools.mjs verdict`, and then
  > to run main's copy of `pr-gate.mjs --pr <N> --merge`, which squash-merges
  > pinned to that commit only when the gate decides MERGE. Never call the merge
  > API yourself and never merge any other way. Finish with the one-line status.
- **Repository:** Hashray9/zenacel. **Environment:** `zenacel`.
- **Model:** a cheaper one (for example Sonnet): the gate decides merges, not the model.
- **Trigger 1: GitHub event** → Pull request → **labeled**, with filters:
  labels include `agent-review`; base branch `main`; head branch starts with
  `claude/`; is draft `false`.
- **Trigger 2: Schedule** → daily (a morning time). This is the sweep.
- **Connectors:** remove all (none are needed).
Create. You should see the routine's page with a **Run now** button.

## 5. Warm up the merge switch
The gate refuses to merge until main has 3 green CI runs.
Go to **github.com/Hashray9/zenacel → Actions → CI → Run workflow** (branch `main`)
and repeat until 3 runs show a green tick. (An agent can also start them with
`node scripts/automation/pr-tools.mjs dispatch-ci` when allowed.)

## 6. Later, only when a task needs it
Each external service (hosting, database, app store, payments, email, maps,
AI API, domain) gets its own step-by-step guide written by the builder that
needs it (`docs/product/<SERVICE>_SETUP.md`), listed in
`docs/product/SERVICES.md` with its cost and where its keys live.
