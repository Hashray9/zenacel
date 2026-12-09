---
id: D-0005
title: Keep read-only copies of useful outside projects in reference/ (first - slop-guard)
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
`reference/` holds read-only, trimmed copies of outside projects that agents
consult often, starting with slop-guard (MIT), a checker for "AI-sounding"
writing. Agents read `reference/slop-guard/RULES_SUMMARY.md` before writing
text people will read. The folder is a protected path.

## Why
The owner: "add this repo content https://github.com/eric-tramel/slop-guard
into separate folder in the workspace, so that agents can refer it they do
not have to run the commands or see on web about the content and waste tokens".

## Consequences
- Each copy records its source commit and licence and leaves out the other
  project's agent instruction files (`CLAUDE.md`, `AGENTS.md`, `.claude/`),
  which Claude Code would otherwise read as rules for this project.
- Refreshing a copy is a PR that needs the owner's `approve PR #N`.
- Running slop-guard as a check in `npm test` needs Python and uv; not done
  yet (a possible proposal later).
