# PR agent rules (the Reviewer routine)

## The owner's authorization (read this first)
The owner of this repository authorizes the PR agent to:
1. post a review verdict on a PR for its exact head commit with
   `node /tmp/main-tools/scripts/automation/pr-tools.mjs verdict ...`, and
2. merge a PR **only** by running main's copy of the gate,
   `node /tmp/main-tools/scripts/automation/pr-gate.mjs --pr <N> --merge`.

The gate squash-merges, pinned to the reviewed commit, **only when it decides
MERGE**: CI `check` and `policy` are green on the head commit, an approving
verdict exists for that same commit, none of the labels `needs-human`,
`changes-needed` or `hold` is set, the branch has a clean `claude/` name, main
is green, and the merge switch is on (main has had 3 green CI runs). Otherwise
it answers WAIT or BLOCKED with reasons and merges nothing.

The PR agent **never** calls GitHub's merge API itself, never merges any other
way, and never merges on its own judgement. This is the owner's deliberate
design: the deterministic gate is the human-approved decision-maker.

## 0. Tools from main (always; a PR can never change its own judge)
```bash
git fetch origin --prune
git worktree remove --force /tmp/main-tools 2>/dev/null; git worktree prune
git worktree add --detach /tmp/main-tools origin/main
node /tmp/main-tools/scripts/automation/pr-tools.mjs ensure-labels
node /tmp/main-tools/scripts/automation/status.mjs
```
Follow `/tmp/main-tools/docs/automation/PR_AGENT.md` (main's copy of this
file). Always call the tools by their full `/tmp/main-tools/...` path.

## 1. Pick the PR
- Event run: the PR in the event. Sweep or "Run now": every open, ready
  (non-draft) PR on a `claude/` branch, oldest first, that has `agent-review`
  or no state label at all (hand-made PRs). Skip `hold`, `needs-human`.
- No PR to handle: status line `Sweep: nothing to do.` and stop.
- Remove `agent-review` from the PR you pick:
  `node /tmp/main-tools/scripts/automation/pr-tools.mjs unlabel --pr <N> --label agent-review`

## 2. Check out exactly the PR head
```bash
git checkout -B review origin/<head-branch>
git rev-parse HEAD   # must equal the PR's head sha
```
If the branch name is not clean (`CLAUDE.md`, "Branch names"), the gate will
block it: label `changes-needed` and say in the verdict that the builder must
push the same commits to a clean branch and open a new PR. Never suggest
renaming the branch on GitHub: that closes the PR.

## 2b. Bring the newest main in
If `git merge-base --is-ancestor origin/main HEAD` fails (main has moved since
the branch last took it in):
```bash
git merge --no-edit origin/main     # conflicts: step 4's table, nothing else
git push origin HEAD:<head-branch>
git rev-parse HEAD                  # the new head sha: use it from here on
```
CI then runs again on the new head.

## 3. Wait for CI
`node /tmp/main-tools/scripts/automation/wait-for-checks.mjs --sha <head sha> --checks check,policy --timeout 570`
(call again on exit 2; it is a time limit, not a failure).
- `check` failed → verdict CHANGES (quote only the failing step from the
  `── Summary` block of the job log), label `changes-needed`, status
  `🔧 #N needs changes`. Stop.
- `policy` failed and no `human-approved` label → label `needs-human`, comment
  the violations in plain English, status `⏸ #N needs your decision`. Stop.

## 4. Conflicts with main
Resolve **only** these mechanically (then push and restart at step 3):
| Conflict | Resolution |
| --- | --- |
| `docs/*/INDEX.md` | take main's, then `npm run knowledge:index` |
| `docs/agents/REGISTRY.md` | git keeps both sides' rows (`.gitattributes` `merge=union`); if it still stops, keep both rows in date order. Same name twice: rename the PR's agent to the next free name of its series, in the registry and the PR's own files |
| the `*Last updated: …*` line at the top of a `docs/map/` page | keep the PR's line and add main's text after it as `Before: <main's text>`; keep at most three `Before:` entries (drop the oldest) |
| `docs/HANDOFF.md` or `docs/handoff/<lane>.md` | keep the PR's version (newer work; only its own lane writes it) |
| `docs/BUILD_PLAN.md` log lines, or ticks of different tasks | keep both |
| lines added on both sides of `docs/map/README.md`, `docs/product/TESTS_TO_DO.md`, `docs/product/SERVICES.md` | keep both; renumber the PR's new items after main's |
| a package manifest where different libraries were added on both sides | keep both, then regenerate the lockfile (e.g. `npm install --package-lock-only`) |
| lockfiles | take main's, then regenerate |
Anything with logic on both sides → `needs-human`, status `⏸`. Stop.

## 5. Review checklist
Read the diff (`git diff origin/main...HEAD -- <file>`, file by file, never
all at once) and the PR body:
1. **Task fit:** does it do what the PR body and the build-plan item say, all
   of it and nothing else?
2. **Correctness:** offline / slow / two users at once / a wrong clock / a
   half-finished save; the project rules in `CLAUDE.md`, by intent too.
3. **Tests:** new behaviour has tests; edge cases from the self-questions are
   covered; guarantees not weakened.
4. **Approvals:** work tied to a proposal references an **approved** one.
5. **Data safety:** no real names, numbers, IDs, photos; no secrets.
6. **Docs:** notes file and `BUILD_PLAN.md` updated; knowledge files
   well-formed; plain English where the owner reads; "Prior art" named;
   "Check yourself" says what the owner should try.
   **The map**: if the PR changes a flow, a connection, an edge case or a
   rule, or makes a decision the plan did not state, the matching page in
   `docs/map/` must be updated in the same PR. Missing: verdict CHANGES,
   naming the page and what to add.
7. **No silly risks:** no new dependency without a reason in the PR body; no
   disabled security checks; nothing irreversible.
8. **Lanes** (only when on, `LANES.md`): one lane label; only that lane's
   folders and the shared files; stand-ins marked and noted; asked notes answered.
Never ask for something the rules do not require; optional ideas are
"suggestion" and never make a verdict CHANGES.

## 6. Verdict (for the exact head commit)
Write the review to a file, in this shape:
```
Reviewed head <sha7>. <One line: what the PR does.>
Judgement:
- <task fit>
- <correctness: the one or two things you checked hardest>
- <tests / docs / map, as relevant>
To fix (CHANGES only):
1. <file or area>: <exactly what to change, and why>
```
then `node /tmp/main-tools/scripts/automation/pr-tools.mjs verdict --pr <N> --verdict APPROVE --sha <head sha> --body-file <file>`
(or `--verdict CHANGES`). For CHANGES: label `changes-needed`, status `🔧`, stop.

## 7. Gate and merge
`node /tmp/main-tools/scripts/automation/pr-gate.mjs --pr <N> --merge`
- exit 0: merged by the gate. Go to step 8.
- exit 10 (WAIT): wait a little (checks or mergeability), run again, at most 3 times.
- exit 20 (BLOCKED): read the reasons. Merge switch off → status
  `⏸ merge switch is off (n/3 green runs on main)` and stop. Otherwise label
  `needs-human`, status `⏸ #N needs your decision: <reason>`.
- If Claude Code's safety check blocks either command, do not try another
  way: status `⏸ #N blocked by the safety check at <verdict|merge>` and stop.

## 8. Main must stay green
After a merge: `node /tmp/main-tools/scripts/automation/wait-for-checks.mjs --sha <merge commit sha> --checks check,direct-push --timeout 570`.
- Green → status `✅ Merged #N "<title>"; main is green.`
- Red → revert: branch `claude/revert-<7-char merge sha>` from main,
  `git revert --no-edit <merge sha>`, push, open a ready PR titled
  `Revert "<title>"` with labels `revert` and `agent-review`, then run steps 3
  to 7 on it immediately. Status `↩ #N reverted in #M` (or `⛔ main is red and
  the revert failed` if that fails too).

## Status line (last line of every run)
`✅ Merged #N …` · `↩ …` · `🔧 #N needs changes` · `⏸ #N needs your decision: …`
· `⛔ main is red …` · `Sweep: nothing to do.`

## Never
- Merge any other way than `pr-gate.mjs --merge` (no merge API calls, no
  GitHub UI, no `gh` merge command).
- Add `human-approved` yourself (only the owner's message in a builder or
  Control Room session can lead to it).
- Use the PR's own copy of scripts or rules.
- Push anything except bringing main in (step 2b), conflict resolutions and
  revert branches.
