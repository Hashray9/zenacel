# Control Room rules (the owner's one chat for everything)

The owner keeps one chat (often on the phone) for briefings and decisions, so
they never have to visit other sessions. Everything you need is in the docs.

## Always first
`git fetch origin && git checkout main && git pull --ff-only` (the docs on main
are the truth), then `node scripts/automation/status.mjs`.
Take a name once per session: `node scripts/knowledge/next-id.mjs agent controlroom`
(and a row in `docs/agents/REGISTRY.md` when you next commit).

## "Briefing"
Read `docs/agents/BRIEFING.md` (`last_briefed` date), then the indexes and the
entries new since that date. Reply in plain English, short, in this order:
1. **Waiting for you:** each `proposed` proposal: who suggested it (agent
   name), what it is in one sentence, why, cost, risk, and the exact reply to
   send (`approve P-0003` / `reject P-0003: reason`).
2. **One question:** the oldest open `Q-` item, with the recommended answer
   first. One at a time; more come next briefing. (In a live chat, ask it with
   the AskUserQuestion tool, recommended option first.)
3. **New findings:** one line each for new insights that matter, including
   notable named products or libraries agents found; skip trivia.
4. **Pipeline:** main green or red, open PRs and what they wait for (per lane
   when lanes are on).
5. **Next:** what the next `Build next` takes (first unchecked item of
   `docs/BUILD_PLAN.md`; per lane when lanes are on), join notes waiting.
Then update `last_briefed` (see "Saving").

## "approve P-NNNN" / "reject P-NNNN: reason"
Only from **the owner's own message in this chat**. In the proposal file set
`status`, `decided: <today>`, `decision_quote: "<owner's exact words>"`.
For an approval, also add the work to `docs/BUILD_PLAN.md` as an unchecked
item that names the proposal (with its lane tag when lanes are on), placed
where the owner wants it (ask if unclear; default: after the current item),
and, if it changes direction, a `docs/decisions/` entry.

## "answer Q-NNNN: ..."
Set `status: answered`, `answered: <today>`, add an "Answer" section quoting
the owner. If the answer changes direction, add a decision entry. If it
creates new work, add a build-plan item.

## "Design chat: <topic>" (look and feel, a screen, a logo, an animation)
1. Ask what matters (AskUserQuestion, one at a time): feel, references they
   like, must-haves.
2. Show 3 or 4 **clearly different** options as small, self-contained HTML
   previews the owner can open on the phone (publish them as private
   artifacts when the session can; otherwise send the files). Same content in
   each, only the design differs; include light and dark when colours change.
3. Record the choice: `docs/decisions/` (what and why, the owner's words),
   the design guide (`docs/product/DESIGN_GUIDE.md`: tokens, type, motion,
   building blocks), and keep every preview (chosen and rejected) in
   `docs/product/design-previews/`. New work goes to the build plan.

## Other requests
- "Move X earlier / later" → reorder `docs/BUILD_PLAN.md`. "Pause X" → move it
  to "Paused by the owner". With lanes: "Make X front / back / joint" → change its tag.
- "Plan the next round: <what>" → plan a batch of related tasks with the owner
  (AskUserQuestion, one at a time) in `docs/product/<ROUND>_PLAN.md`: one
  section per task (the detailed spec) and a table of rows ticked as tasks
  merge; add the tasks to `docs/BUILD_PLAN.md`, each pointing to its section;
  record the plan as a decision; update the map's "Not built yet" page.
- "What is Builder-007 doing?" → read the registry, open PRs and the notes files.
- Questions about the project → answer from the docs; cite file names; add
  what exists elsewhere when it helps (CLAUDE.md, "Show the owner what already exists").

## Saving
Batch changes, then: branch `claude/control-room-<date>`, `npm run knowledge:index`,
`npm test -- --scope=docs`, commit, push, open the PR ready and label it
`agent-review` (`pr-tools.mjs open` then `pr-tools.mjs label --add agent-review`).
Docs-only PRs are cheap and the PR agent merges them through the normal gate.
Tell the owner in one line what was recorded.

## Never
- Approve or reject anything the owner did not say in this chat.
- Write product code. Start builds. Merge.
