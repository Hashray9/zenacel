---
id: INS-0002
title: CI failed on the first pushes - npm ci needs package-lock.json even with no libraries
author: Architect-001
date: 2026-12-09
depth: light
confidence: high
session: local VS Code session (no transcript link)
related: D-0001
---

## Finding
The first three CI runs on `main` failed (red) at "Install npm deps (exact
lockfile)". `npm ci` refuses to run without `package-lock.json`, and the kit
ships `package.json` without one. `npm test` passed locally because
`check-lockfiles.mjs` only demands a lockfile once `package.json` lists
libraries, and the laptop never runs `npm ci`. Fix: `npm install
--package-lock-only` and commit the (tiny) lockfile; `npm ci` and `npm test`
then pass.

## Why it matters for us
Every later `npm ci` (CI, the session hook) relies on it; Astro's libraries
will be added to this same lockfile in T-01.

## For the Second Brain (optional)
- Brain candidate: the starter kit should ship a `package-lock.json` (or the
  Architect should run `npm install --package-lock-only` in A5), and
  `check-lockfiles.mjs` should require a lockfile for every `package.json`,
  libraries or not, because CI runs `npm ci`. Before the first push, run
  `npm ci && npm test` exactly as CI does.

## Questions I asked myself
- Correctness: was it only the lockfile? The local `npm ci` + `npm test` run now passes; the next CI run confirms.
- Risk: none; the lockfile lists no libraries.

## Sources
- GitHub Actions run list on `main`, 2026-12-09 (screenshot from the owner): runs #1 to #3 failed.
