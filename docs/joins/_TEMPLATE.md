---
id: J-0000
title: One line: the connection, e.g. "Refresh the order list"
author: FrontBuilder-000
date: 2026-01-01
status: asked
from: front
next: back
contract:
session: https://claude.ai/code/session_...
---

<!--
Used only when lanes are on (scripts/project.config.mjs).
status:   asked (one lane needs it) · ready (it exists; connect it) · in-use (connected, stand-in gone) · withdrawn
from:     the lane that wrote the note · next: the lane that must act now ("none" once in-use or withdrawn)
contract: the real function / endpoint names, comma-separated, once they exist
Rules: docs/automation/LANES.md section 4.
-->

## What is needed (or what was built)
Plain words first: what the user does and what must happen. Then the call as
the asking side imagined it, e.g. `listOrders(): Promise<Order[]>`.

## What was assumed
Answer shape, the empty case, no connection, slow, many records, two users at once.

## Stand-in
Where it is (marked `STAND-IN J-0000`) and what it fakes. "None" when the other lane wrote the note.

## Answer from the other lane
What was built, and anything that differs from the request and why.

## Log
- 2026-01-01 FrontBuilder-000: asked.
