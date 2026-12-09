# Owner guide (one page)

Everything runs from the **Claude app → Code**, environment **zenacel**.
Start a **new session for each task** (fresh context each time) and give it a
short title (`T-04 login`, `Research payments`). Keep one **Control Room**
chat and reuse it.

## What to send
| You send | What happens |
| --- | --- |
| `Build next` | A Builder takes the next task in `docs/BUILD_PLAN.md`, builds and tests it, opens a PR. The PR agent reviews and merges through the gate. Also fixes a PR marked `changes-needed` or continues a stopped draft. |
| `Build next: <task or idea>` | Same, for a specific task or a fix outside the queue. |
| `Research light: <topic>` (or `medium` / `deep`) | An Explorer researches and writes findings, questions and proposals. No code. |
| `Briefing` | Control Room: what is waiting for you, one question, new findings, pipeline state. |
| `approve P-0003` / `reject P-0003: reason` | Control Room records your decision; approved work joins the queue. |
| `answer Q-0001: ...` | Control Room records your answer. |
| `move T-06 before T-03` · `pause T-07` | Control Room reorders the queue. |
| `Design chat: <topic>` | Control Room shows you 3 or 4 design options to pick from, and records your choice. |
| `approve PR #N` | Only after a `⏸ needs your decision` for protected files: lifts the policy objection; every other check still applies. |
| `main is red: find and fix the cause` | After a `⛔`. |
| `test now` · `Build next: test reports` | Start a round of the things you test yourself (`docs/product/TESTS_TO_DO.md`), then send the results. |
| `Update the second brain` | A BrainKeeper reads this project and improves your Second Brain file; asks you before removing anything. |

## Status lines (PR agent: claude.ai/code/routines → PR agent → History)
| Line | Meaning | What you do |
| --- | --- | --- |
| `✅ Merged #N …; main is green.` | Done | Next `Build next` |
| `🔧 #N needs changes` | Review or CI found problems | Send `Build next` (it fixes them) |
| `⏸ #N needs your decision: …` | Protected files, a conflict, or a block | Read the reason; `approve PR #N` only if you agree |
| `↩ #N reverted in #M` | Main broke after a merge; it was undone automatically | Send `Build next` to redo it properly |
| `⛔ main is red …` | The revert failed too | Send `main is red: find and fix the cause` |
| `Sweep: nothing to do.` | Daily check, all quiet | Nothing |
If a PR seems stuck, press **Run now** on the PR agent routine.

## What you still check yourself
- Every PR says under **"Check yourself"** what to try (a preview link, a phone
  build, exact taps) or "Nothing".
- Never merge a PR by hand, and never rename a branch that has a PR (it closes the PR).
- Never paste a password, key or token into a chat; agents tell you where it goes.

## Where things are
Decisions `docs/decisions/` · Queue `docs/BUILD_PLAN.md` · Notes
`docs/HANDOFF.md` · Map `docs/map/` · Findings `docs/insights/` · Your
questions `docs/questions/` · Suggestions `docs/proposals/` · Services and
accounts `docs/product/SERVICES.md` · Setup clicks `docs/automation/SETUP.md`.
