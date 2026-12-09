---
id: D-0001
title: We build with the Second Brain system (roles, knowledge, PR agent, merge gate)
date: 2026-12-09
status: agreed
source: Owner + Architect-001
---

## Decision
The Zenacel website is built with the owner's Second Brain system
(`docs/brain/SECOND_BRAIN.md`): one session per task with a role, the
knowledge folders and the map as memory, `npm test` as the one check, CI, and
the PR agent that merges only through the merge gate.

## Why
The owner asked to follow the brain ("checkout the md file and follow part
0") and approved the set-up: "Set up now (Recommended)".

## Consequences
- Every change reaches `main` through a pull request; only the first set-up
  commits are pushed directly.
- Protected files (CI, scripts, rules, config) change only with the owner's
  `approve PR #N`.
