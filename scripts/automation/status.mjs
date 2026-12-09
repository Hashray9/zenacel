#!/usr/bin/env node
// Pipeline + knowledge status. Printed at the start of every cloud session.
// Never fails: anything it cannot read is reported as unavailable.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import config from '../project.config.mjs';
import { repoRoot } from '../lib/repo.mjs';
import { loadEntries } from '../knowledge/lib.mjs';
import * as gh from './github.mjs';
import { MERGE_SWITCH_RUNS } from './pr-gate.mjs';

export const BRIEFING = 'docs/agents/BRIEFING.md';

/** Read "last_briefed: YYYY-MM-DD" from the briefing marker. */
export function lastBriefed(text) {
  return (text.match(/^last_briefed:\s*(\d{4}-\d{2}-\d{2})/m) ?? [])[1] ?? null;
}

function knowledgeLines(root) {
  const marker = path.join(root, BRIEFING);
  const since = existsSync(marker) ? lastBriefed(readFileSync(marker, 'utf8')) : null;
  const proposals = loadEntries(root, 'proposal').entries.filter((e) => e.data.status === 'proposed');
  const questions = loadEntries(root, 'question').entries.filter((e) => e.data.status === 'open');
  const insights = loadEntries(root, 'insight').entries.filter((e) => !since || e.data.date > since);
  const list = (items) => (items.length ? items.map((e) => `${e.data.id} (${e.data.title})`).join(', ') : 'none');
  return [
    `Awaiting owner:  ${list(proposals)}`,
    `Open questions:  ${list(questions)}`,
    `New insights:    ${insights.length ? insights.map((e) => e.data.id).join(', ') : 'none'}${since ? ` (since ${since})` : ''}`,
  ];
}

function pipelineLines() {
  const lines = [];
  const prs = gh.listOpenPRs();
  if (prs.length === 0) lines.push('Open PRs:        none');
  for (const pr of prs) {
    const labels = pr.labels.map((l) => l.name).join(', ');
    lines.push(`Open PR #${pr.number}:  ${pr.draft ? '[draft] ' : ''}${pr.title}${labels ? ` {${labels}}` : ''} (${pr.head.ref})`);
  }
  const completed = gh.listMainRuns(50).filter((r) => r.status === 'completed');
  const green = completed.filter((r) => r.conclusion === 'success').length;
  const latest = completed[0];
  lines.push(`Main CI:         ${latest ? (latest.conclusion === 'success' ? 'green ✅' : `RED ⛔ (${latest.conclusion})`) : 'no runs yet'}`);
  lines.push(`Merge switch:    ${green >= MERGE_SWITCH_RUNS ? 'on' : `off (${green}/${MERGE_SWITCH_RUNS} green runs on main)`}`);
  return lines;
}

function main() {
  const out = [`── ${config.name} status ──`];
  try {
    out.push(...knowledgeLines(repoRoot()));
  } catch (err) {
    out.push(`Knowledge:       unavailable (${err.message.split('\n')[0]})`);
  }
  try {
    out.push(...pipelineLines());
  } catch (err) {
    out.push(`GitHub:          unavailable (${err.message.split('\n')[0].slice(0, 120)})`);
  }
  console.log(out.join('\n'));
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
