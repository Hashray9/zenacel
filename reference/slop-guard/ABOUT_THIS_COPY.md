# About this copy of slop-guard

- **Source:** https://github.com/eric-tramel/slop-guard
- **Commit copied:** `7ef2113c52f1b4765287f90ac0741b2051d66fcb` (2026-07-09), copied 2026-12-09 by Architect-001
- **Licence:** MIT, Copyright (c) 2026 Eric W. Tramel ([`LICENSE`](LICENSE), kept as the licence requires)
- **Read only:** reference material for agents. Do not edit, build, test or run it here.

## What it is
A rule-based prose linter: it scores text 0-100 for formulaic AI writing
(hype words, stock phrases, "A, not B" slogans, em-dash overuse, bullet and
bold overuse, uniform sentence rhythm...). No AI model, no network calls.

## How agents use it here
1. Read [`RULES_SUMMARY.md`](RULES_SUMMARY.md) (one plain file, all 24 rules
   with flag/pass examples). It is generated from `docs/rules/`, whose pages
   are mostly HTML and cost far more tokens.
2. Open a rule's code under `src/slop_guard/rules/` only for its exact word or
   phrase list. Penalties and thresholds: `src/slop_guard/rules/assets/default.jsonl`.
3. To actually score a text, the tool needs Python and `uv` (`uvx --from
   slop-guard sg -v <file>`). It is not part of `npm test` today.

## What is here
`README.md`, `LICENSE`, `pyproject.toml`, `docs/` (get-started, agents, rule
pages), `src/` (the full rule engine and word lists), `RULES_SUMMARY.md` (ours).

## What was left out, on purpose
- Its `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/`, `.mcp.json`: agent
  instruction files for *its* project. Claude Code reads such files
  automatically from folders it works in, so they would mix another project's
  rules into ours.
- `.github/` (its CI), `tests/`, `tools/`, `Makefile`, `uv.lock`,
  `zensical.toml`: for developing slop-guard itself.
- `benchmark/`, `landing/`, `docs/images/`, `docs/stylesheets/`: about 5 MB of
  fonts, charts and pictures.
