# Zenacel: rules for every agent

## The product in one paragraph
The marketing website of **Zenacel Technologies**, a software studio that
designs, builds and supports custom software for businesses (web apps,
internal tools, AI agents, automation). One page, read mostly on phones and
laptops by business owners and managers. It must say clearly what Zenacel
offers and make it easy to get in touch, in a calm black-and-white design
where the logo draws itself. **`DESIGN.md` is the source of truth** for look,
copy and motion (D-0004); requirements: `docs/product/REQUIREMENTS.md`.
Read `docs/decisions/` before anything else: those are agreed and not up for
re-debate.

## The owner
- Not a programmer; builds with AI agents and drives work from the Claude app
  (often the phone). Write everything the owner reads in **plain English**;
  explain jargon the first time.
- Prefers **questions one at a time**: in a live chat through the
  AskUserQuestion tool with the recommended option first, marked
  "(Recommended)"; otherwise as files in `docs/questions/` (Q-NNNN).
- **Free tiers first.** Anything paid: say so, give the free alternative.
- **Never ask for secrets in chat.** Say where to enter them (site, menu, field).
- Nothing irreversible (deleting, paying, publishing, sending to real users)
  without the owner's yes in this session.

## Architecture (D-0003, D-0006)
| Part | Where | Language / tool |
| --- | --- | --- |
| Pages and sections | `src/pages/`, `src/components/` | Astro 7 components, TypeScript strict, no UI framework |
| Theme (every design value) | `src/styles/theme.css` | Tailwind CSS v4 `@theme` |
| Site copy (every word) | `src/content/` | one content file, matching `DESIGN.md` section 7 |
| Hero animations | `src/scripts/` | plain TypeScript: SVG stroke drawing + canvas dot grid |
| Contact form endpoint | `src/pages/api/contact.ts` | on-demand route on Cloudflare; Turnstile + Resend (T-11) |
| Hosting | Cloudflare (Workers static assets) | `@astrojs/cloudflare`; preview link per PR |
| Browser tests | `tests/` | Playwright + axe; Lighthouse CI |

## Project rules (checked by `npm test` where marked)
1. **Every design value comes from the theme** (`src/styles/theme.css`):
   no hex/rgb colours and no Tailwind arbitrary values (`py-[130px]`) in
   components; every radius is 0. *(rules: `no-hard-coded-colours`,
   `no-tailwind-arbitrary-values`)*
2. **Every word comes from the content file** and matches `DESIGN.md`; copy
   changes need the owner (D-0004).
3. **No UI framework, no animation or smooth-scroll library**; under 50 KB of
   JavaScript; only `transform`, `opacity`, `stroke-dashoffset` animate;
   `prefers-reduced-motion` shows the finished logo and a still grid.
   *(rule: `no-ui-framework-or-animation-library`)*
4. **Accessible and responsive**: one `h1`, an `h2` per section, labelled
   fields, visible square focus, no horizontal scroll at 360 px.
5. **No secrets in browser code**; keys only in Cloudflare's secret settings.
6. **Writing** (site copy, docs, PRs) follows
   `reference/slop-guard/RULES_SUMMARY.md`: plain and specific, no hype.
7. **Tests only grow.** Guarantees live in `tests/guarantees/` (append-only, policy enforces it).
8. Deterministic tests: no real clock, randomness or network in unit tests;
   inject them (the hero's random stars take a seed).

## Data safety
Real personal or business data never enters the repo: no real names, phone
numbers, emails, IDs, addresses, payment details, photos of real documents.
Use fake values (`scripts/safety-allowlist.json`). Secrets live only in the
host's secret store. `npm test` fails otherwise.

## One check command
`npm test` runs, in order: knowledge indexes, approval rule, join notes,
project rules, lockfiles committed, data safety, script tests, then the stack's own checks
(`stackSteps` in `scripts/project.config.mjs`). It is the truth in the cloud
session and in CI. Never claim something passes without running it.

## Roles: what each session does
Every session works as exactly one role and gets a name from the registry:
`node scripts/knowledge/next-id.mjs agent <role>`, then a row at the end of
`docs/agents/REGISTRY.md`.

| Owner sends | Role | Read and follow |
| --- | --- | --- |
| `Set up` (first session), `adopt the system` | Architect-NNN | `docs/brain/SECOND_BRAIN.md` Part 3 |
| `Build next` (or `Build next: <task>`) | Builder-NNN | `docs/automation/BUILDER.md` |
| `Build next <lane>` (only when lanes are on) | <Lane>Builder-NNN | `docs/automation/BUILDER.md` and `docs/automation/LANES.md` |
| `Research light/medium/deep: <topic>` | Explorer-NNN | `docs/automation/EXPLORER.md` |
| `Briefing`, `approve P-NNNN`, `reject P-NNNN: why`, `answer Q-NNNN: ...`, `Design chat: <topic>` | ControlRoom-NNN | `docs/automation/CONTROL_ROOM.md` |
| (routine, automatic) | Reviewer | `docs/automation/PR_AGENT.md`, always from `origin/main` |
| `Update the second brain` | BrainKeeper-NNN | `docs/brain/SECOND_BRAIN.md` Part 13 |
| anything else | ask which role, or act as ControlRoom for questions about the project | |

## Show the owner what already exists (all roles, every topic)
When a task or question touches a problem others have solved, **name the best
existing products, open-source libraries, standards, papers or known
techniques**, 2 to 5 of them, before or alongside your own answer. For each:
what it is (one line), why it is relevant here, what we can **learn, reuse or
avoid**, cost and licence, how mature it is, and a link. Check with a light
web search when facts may have changed; say what you could not verify. End
with a recommendation (adopt / copy the idea / avoid) in plain English.
Builders put this in the PR body under "Prior art"; Explorers make it the core
of their report; the Control Room mentions notable finds in the briefing.
Keep it short; go deeper only when the owner asks. It never replaces doing the task.

## Reference copies (read, never edit)
`reference/` holds read-only copies of outside projects so agents need no web
search or clone for them (index: `reference/README.md`). For any text people
will read (website copy, docs, PR bodies), follow the writing rules in
`reference/slop-guard/RULES_SUMMARY.md`: plain, specific words; no hype words,
stock phrases or slogan patterns.

## Knowledge system (all roles)
- Formats and rules: `docs/automation/KNOWLEDGE.md`.
- **The map (`docs/map/`) is read first and kept true.** One page per part:
  flows, connections, edge cases, decisions made while building. If your work
  changes a flow, a connection or an edge case, or you decide something the
  plan did not say, update that page in the same PR. The PR agent sends back
  a PR that should have updated the map and did not.
- **Ask yourself questions before working** (six headings in KNOWLEDGE.md).
- Findings → `docs/insights/`. Owner-only questions → `docs/questions/`.
  Suggestions → `docs/proposals/`. Agreed things → `docs/decisions/`.
- **Nothing proposed is built until the owner's own message says
  `approve P-NNNN`.** `scripts/knowledge/check-approvals.mjs` enforces it.
- Research depth: **light by default**. Medium or deep only when the owner asks.
- After editing those folders run `npm run knowledge:index`.

## Merging (the owner's authorization)
Only the PR agent merges, and only when `pr-gate.mjs` says MERGE. The owner
authorizes the PR agent to post a review verdict for a PR's exact head commit
(`pr-tools.mjs verdict`) and then to run **main's copy** of
`pr-gate.mjs --pr <N> --merge`. That script squash-merges, pinned to the
reviewed commit, only when CI `check` + `policy` are green on that commit, an
approving verdict exists for that commit, no `needs-human` / `changes-needed` /
`hold` label is set, the branch name is clean, main is green and the merge
switch (3 green CI runs on main) is on. No agent calls the merge API itself,
and no one merges on judgement. Details: `docs/automation/PR_AGENT.md`.

## Branch names (the gate refuses anything else)
| Work | Branch |
| --- | --- |
| Build-plan task T-01 | `claude/t01-<what>` |
| A part of a task, T-09b | `claude/t09b-<what>` |
| Research | `claude/research-<topic>` |
| Control Room records | `claude/control-room-<YYYY-MM-DD>` (add `-2` for a second one) |
| PR agent revert | `claude/revert-<7-char sha>` |
| Owner-requested fix outside the queue, brain updates | `claude/fix-<what>` |
Lowercase words joined by `-`, at most 60 characters. If your session started
on an auto-named branch, create the clean branch yourself before your first
push. Never rename a branch that has an open PR (that closes the PR); push the
same commits to a clean branch and open a new PR instead.

## Git and GitHub
- Never push to `main` (only the first set-up commits may, see the brain).
- GitHub from a cloud session is **REST only**: use `gh api` or
  `scripts/automation/*.mjs`. `gh pr` / `gh issue` / GraphQL fail by design.
- Write files with the editor tools, not `echo`/`sed`, for anything with escapes.
- Commit messages end with: `Co-Authored-By: Claude <noreply@anthropic.com>`

## Never
- Merge by judgement: only `scripts/automation/pr-gate.mjs --merge` merges.
- Edit protected paths without the owner's "approve PR #N" (the list is in
  `scripts/project.config.mjs`).
- Delete, skip or weaken tests.
- Build anything from an unapproved proposal.
- Put secrets or real personal / business data anywhere in the repo.
- Change the Second Brain (`docs/brain/`) unless the owner said `Update the
  second brain`; this project's own decisions, designs and explanations go
  in this project's docs, never in the brain (brain Part 13).
