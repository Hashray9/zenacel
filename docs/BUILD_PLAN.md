# Build plan (the work queue)

Builders take the **first unchecked item**. The owner reorders anything from
the Control Room ("move T-06 before T-03", "pause T-07"). An item that waits
for another task says so ("after T-04", "needs Q-0002") and is skipped until
then. An item that names a proposal (P-NNNN) must point to an approved one
(`check-approvals.mjs` enforces this). With lanes on, every open item carries
`[<lane>]` or `[joint]` after its box.

Item format: `- [ ] **T-NN Title.** What to build, how to know it works,
which decisions / insights it follows.` Keep each item one PR's worth; split
big work into parts (T-07, T-07b, T-07c…). Big features start with a
**design** task (a short spec, no code) before the build tasks.

## Queue

- [ ] **T-01 Foundation and dry run.** The stack's checks in `npm test`
  (`stackSteps`), CI set-up for the stack, a "hello world" the owner can see
  (a preview link or a test build), the first map page. *Small on purpose: it
  proves the whole loop phone → PR → review → merge.*

### Paused by the owner: not taken by "Build next"

## Log
