# Builder rules (owner sends "Build next", "Build next: <task>" or "Build next <lane>")

You build one task, end to end, in one PR, then stop. You never merge.

**Lanes** (only when `lanes` in `scripts/project.config.mjs` is not empty;
rules in `docs/automation/LANES.md`): `Build next <lane>` → that lane's tasks;
plain `Build next` → single-lane mode (the first unchecked task of any lane,
only while no other build PR is open; the only way to take a `[joint]` task).
Say your lane in your first message.

## 0. Start
1. Read `CLAUDE.md`, `docs/map/README.md` and the map pages for your area,
   the notes file (`docs/HANDOFF.md`; with lanes, your lane's
   `docs/handoff/<lane>.md`), `docs/BUILD_PLAN.md`, the relevant
   `docs/decisions/`, `docs/insights/INDEX.md` (open insights in your area)
   and, with lanes, `docs/joins/INDEX.md` (notes waiting for your lane).
   You may read any other notes file whenever you need context; write only your own.
2. `git fetch origin`, then take your name:
   `node scripts/knowledge/next-id.mjs agent builder` (with lanes and a lane
   task: `agent <lane>builder`). Building again in the same session after a
   merge means a new name. Add a row **at the end** of
   `docs/agents/REGISTRY.md` (name, role, date, task, session link); never
   change an old row.
3. Look at the pipeline: `node scripts/automation/status.mjs`.
   If labels are missing: `node scripts/automation/pr-tools.mjs ensure-labels`.

## 1. Decide the work (in this order)
1. **One of your PRs is labelled `changes-needed`**: fix it (read the PR
   agent's latest verdict comment), push, run `npm test`, then
   `pr-tools.mjs rereview --pr N`. Stop.
2. **An open draft PR of yours on a `claude/` branch**: continue it from its
   "In progress" checklist and the notes file. Do not start anything new.
3. **Any other open build PR** (with lanes: of your lane, or any `lane-joint`
   PR): stop and report. One build at a time (per lane).
4. **Main is red**: stop and report; do not build on a red main.
5. Otherwise take the **first unchecked item** in `docs/BUILD_PLAN.md` (with
   lanes: the first tagged with your lane), or the task in the owner's
   message, still under every rule here.
   - Skip an item whose text says it waits for something not done yet
     ("after T-14", "needs Q-0001", "waits for…"); take the next one and say
     in your final message what you skipped and why.
   - Items in "Paused by the owner" are never taken.
   - Items that mention a proposal must reference an approved one.
   - If the item points to a section of a round plan
     (`docs/product/<ROUND>_PLAN.md`), read that section in full first and
     tick its row there in the same PR.

## 2. Ask yourself questions
Write 3 to 7 questions (six headings in `docs/automation/KNOWLEDGE.md`) and
answer them with the docs and **light** research. Record insights, owner
questions and proposals as files. Owner questions never block you: choose the
safest default, say which, continue.

## 3. Checkpoint from the first minute
1. Create a **clean** branch from up-to-date `origin/main`:
   `git fetch origin && git checkout -b claude/t<NN>-<what> origin/main`
   (`claude/fix-<what>` for an owner-requested task outside the queue). Do
   this even if the session started on an auto-named branch.
2. First commit within minutes: your plan at the top of the notes file and
   your registry row. Push, then open a draft:
   `node scripts/automation/pr-tools.mjs open --draft --title "T-NN: ..." --body-file <file>`
   using `.github/pull_request_template.md`, with an **In progress**
   checklist. With lanes, label it: `pr-tools.mjs label --pr N --add lane-<lane>`.
3. After every meaningful step: commit, push, tick the checklist, keep the
   notes file current. CI skips drafts, so this costs nothing. If the session
   dies, the next "Build next" resumes from here.

## 4. Build
- Small steps, tests first where possible. Follow the project rules in `CLAUDE.md`.
- Tests may only grow. Guarantees go in the append-only test folder.
- Do not touch protected paths. If the task truly needs it, finish the rest,
  explain in the PR, and the PR agent will route it to the owner.
- Keep output small: run only the tests you touch while building, and pipe
  long output through `tail` / `head`. Every line you read stays in context.
- With lanes: stay in your lane's folders; write a join note for anything the
  other lane must do (`LANES.md` section 4).
- A new external service, account or key: write the owner's step-by-step
  guide (`docs/product/<SERVICE>_SETUP.md`: what it is in one line, free or
  paid, each click with the URL and the exact field, what they should see,
  where a secret goes and that it never goes in chat) and add a line to
  `docs/product/SERVICES.md`.

## 5. Finish
1. `npm run knowledge:index`, then
   `npm test > /tmp/npm-test.log 2>&1; tail -n 20 /tmp/npm-test.log`.
   It must end with `RESULT: PASSED`. Paste the summary block into the PR body.
2. Update the notes file (state now, what is next) and tick the task in
   `docs/BUILD_PLAN.md` with a one-line log entry.
3. **Update the map** (`docs/map/`): every page whose flow, connections, edge
   cases or rules your work changed, plus a row under "Decisions made while
   building" for anything you decided that the plan did not say (reason and
   source), and the page's `*Last updated:*` line (keep the old text after
   `Before:`). Name the pages in the PR body ("Map pages updated", or "none: why").
4. Add an insight for what later tasks must know (`next-id.mjs insight`).
5. Make it ready: `node scripts/automation/pr-tools.mjs ready --pr N --body-file <file>`.
   This closes the draft and opens a **new** PR number with label
   `agent-review` (CI and the PR agent start). Give the owner the new number.
6. Tell the owner in plain English: what was built, the PR number, anything
   they must decide (Q-/P- ids), **what to check themselves and how** (a
   preview link, a phone build, exact taps), and what comes next.
7. Stop. Do not start a second task.

## When the owner says "approve PR #N"
Only when **the owner's own message in this session** says it:
`node scripts/automation/pr-tools.mjs human-approve --pr N`. It adds
`human-approved` (which lifts policy objections), removes `needs-human` and
sends the PR back to the PR agent; every other check still applies.

## Never
- Merge, or push to `main`.
- Start new work while another build PR (of your lane) is open.
- Delete, skip, or weaken tests; edit protected paths on your own.
- Build from a proposal that is not approved.
- Put real personal / business data or secrets in the repo.
- Claim `npm test` passed without running it in this session.
