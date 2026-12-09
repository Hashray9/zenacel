# Build lanes (parallel builders)

**Inactive while `lanes: []` in `scripts/project.config.mjs`.** Turn lanes on
only when the owner agrees (a decision entry) and both sides have plenty of
independent work, for example `lanes: ['front', 'back']`.

Two builders can work at the same time, one per lane (for example **front**:
what people see; **back**: server, data, integrations). Each lane has its own
queue tag, its own notes file and its own folders, so they rarely touch the
same file. Where they meet, they leave each other **join notes**. CI, the PR
agent, the merge gate and `npm test` work exactly as before, once per PR.

## 1. What the owner sends
| You send | What happens |
| --- | --- |
| `Build next <lane>` | A builder takes the first unchecked task tagged with that lane in `docs/BUILD_PLAN.md`. |
| `Build next` | Single-builder mode: the first unchecked task of **any** lane, only while no other build PR is open. The only way to take `[joint]` tasks. |
| `Build next: <task>` | That task, in its own lane (or as joint). |

**One build per lane.** Send a lane's next message after that lane's PR shows
`✅ Merged`. Start a **new session for every task** and title it with the
lane: `FRONT · T-13 login`, `BACK · T-15 backups`. A long chat gets slower,
costlier and forgets; each lane's memory lives in its notes file.

## 2. Who owns which folders
(Fill in when lanes are turned on; a lane edits only its own folders.)
| front lane | back lane |
| --- | --- |
| (e.g. `web/src/pages/`, `web/src/ui/`) | (e.g. `server/`, `web/src/api/` contract) |
| notes: `docs/handoff/front.md` | notes: `docs/handoff/back.md` |

**The contract** (the API or bridge one lane offers the other) belongs to the
lane that implements it; the other lane asks with a join note.
**Shared files** (either lane, small changes, merged mechanically by the PR
agent): `docs/BUILD_PLAN.md` (your own task's tick and log line),
`docs/agents/REGISTRY.md` (one row at the end), the knowledge folders (one new
file per entry), `docs/joins/`, `docs/map/README.md` (your own lines), every
map page's `*Last updated:*` line, `docs/product/TESTS_TO_DO.md` (append),
package manifests (adding a library: say so in the PR).
A task that must change both lanes' folders is a **joint** task.

## 3. The queue
Every open task in `docs/BUILD_PLAN.md` carries a tag after its box:
`- [ ] [front] **T-13 …**`, `[back]` or `[joint]`. A lane builder takes the
first unchecked task with its own tag; skips tasks that wait for something;
never takes `[joint]` (it says "T-NN (joint) is next: send `Build next` when
both lanes are idle"). Joint tasks run only while no other build PR is open.

## 4. Join notes (`docs/joins/`)
One short file per connection point (`next-id.mjs join`, template
`docs/joins/_TEMPLATE.md`). `from` = the lane that wrote it; `next` = the lane
that must act now.

**One lane needs something the other lacks:**
1. Build your side fully with a **stand-in**: a small fake in your own folders
   with the comment `STAND-IN J-0007` on the line above it.
2. In the same PR write J-0007: what you need (plain words, and the call as you
   imagined it), what you assumed (answer shape, empty, no connection, slow),
   where the stand-in is; `status: asked`, `from: <you>`, `next: <other>`.
3. The other lane reads waiting notes **before** building, builds to the note
   (or writes why it built something different), sets `status: ready`,
   `next: <asker>`, and `contract:` with the real names.
4. The asker replaces the stand-in with the real call, removes the comment,
   sets `status: in-use`, `next: none`.

**Built something the other lane does not use yet:** write the note directly
as `ready`: how to call it, what can go wrong, a suggested behaviour.
**Changed its mind:** `status: withdrawn`, `next: none`, with the reason.
Notes are never deleted.

`npm test` (`scripts/knowledge/check-joins.mjs`) refuses a stand-in whose note
is finished, and a ready note naming contract functions that do not exist.

## 5. Notes and names
- Each lane writes only its own notes file; anyone may read any notes file.
- Builder names: one series per lane (`next-id.mjs agent <lane>builder`), so
  two lanes never take the same name at the same moment.
- Ids (INS-, Q-, P-, D-, J-) count other open branches too (`git fetch origin` first).
- The map's `*Last updated:*` line: keep the old text after `Before:`.

## 6. When to run two lanes, and when not
Run two lanes when both have tasks that do not need each other and no manual
test round is running. Go back to plain `Build next` for joint tasks, during a
test round, and when main is red. Two sessions use the Claude plan's limit and
CI minutes about twice as fast; shared quotas (for example app-store builds)
are shared by both lanes.
