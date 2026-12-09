# The map

**Read this before changing anything.** One page per part of the product,
showing how things stand **today**: what connects to what, the rules that must
not break, edge cases and how they are handled, and the decisions sessions
made while building. Details stay where they are (spec, insights, decisions);
the map points to them, so you read only what you need.

- **Insights are a diary** (by date). **The map is an atlas** (by part, current
  state). When they disagree, the newer source wins and the map is corrected
  in the same PR.

## The whole product on one screen
(Fill in: a Mermaid flowchart of the parts and how they talk.)

## Pages
| Page | Covers | Main code |
| --- | --- | --- |
| (fill in as parts are built; one page per part, from `_PAGE_TEMPLATE.md`) | | |
| Not built yet (`not-built-yet.md`, create it with the first plan) | what is planned, paused or missing, and where each piece will plug in | none |

## Things that break the product if forgotten
1. (fill in: the few rules every session must know, each with its reason and source)

## Keeping the map true (every session)
- If your work changes a flow, a connection or an edge case, or you decide
  something the plan did not say, update the right page in the same PR, with a
  row under "Decisions made while building" (reason and source).
- If you find the map wrong, fix it and say so in the PR body.
- Keep pages short: summarise in a line and link to the detail. Diagrams are
  Mermaid (text that GitHub draws as pictures).
- Change the page's `*Last updated:*` line and keep the old text after `Before:`
  (at most three `Before:` entries; drop the oldest, git has the rest).

## Why this shape
Borrowed: matklad's ARCHITECTURE.md (a short codemap,
<https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html>), the C4 model's
zoom levels (<https://c4model.com>), Mermaid (<https://mermaid.js.org>) and
decision records (`docs/decisions/`).
