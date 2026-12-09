#!/usr/bin/env node
// The approval rule, checked by a script instead of trust:
// - A proposal is approved/rejected only with the owner's own words quoted
//   ("approve P-0003" / "reject P-0003: ...") and a decision date.
// - Every open build-plan item that mentions a proposal must point to an
//   approved (or implemented) proposal. So nothing unapproved gets built.
// - An answered question records when it was answered.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../lib/repo.mjs';
import { loadEntries } from './lib.mjs';

export const BUILD_PLAN = 'docs/BUILD_PLAN.md';

/** @returns {string[]} problems */
export function checkApprovals({ proposals, questions, buildPlan }) {
  const problems = [];
  const byId = new Map(proposals.map((p) => [p.data.id, p]));

  for (const { rel, data } of proposals) {
    const decided = ['approved', 'rejected', 'implemented'].includes(data.status);
    if (decided) {
      if (!data.decided) problems.push(`${rel}: status "${data.status}" needs a "decided" date`);
      const verb = data.status === 'rejected' ? 'reject' : 'approve';
      if (!new RegExp(`\\b${verb}\\s+${data.id}\\b`, 'i').test(data.decision_quote ?? '')) {
        problems.push(`${rel}: status "${data.status}" needs decision_quote with the owner's words "${verb} ${data.id}"`);
      }
    } else if (data.status === 'proposed' && (data.decided || data.decision_quote)) {
      problems.push(`${rel}: still "proposed" but has a decision recorded`);
    }
  }

  buildPlan.split('\n').forEach((line, i) => {
    if (!/^\s*[-*]\s+\[ \]/.test(line)) return; // only open queue items
    for (const m of line.matchAll(/\bP-\d{4}\b/g)) {
      const p = byId.get(m[0]);
      if (!p) problems.push(`${BUILD_PLAN}:${i + 1}: ${m[0]} does not exist`);
      else if (!['approved', 'implemented'].includes(p.data.status)) {
        problems.push(`${BUILD_PLAN}:${i + 1}: ${m[0]} is "${p.data.status}", not approved by the owner; it cannot be queued`);
      }
    }
  });

  for (const { rel, data } of questions) {
    if (data.status === 'answered' && !data.answered) problems.push(`${rel}: answered question needs an "answered" date`);
  }
  return problems;
}

function main() {
  const root = repoRoot();
  const { entries: proposals } = loadEntries(root, 'proposal');
  const { entries: questions } = loadEntries(root, 'question');
  const planPath = path.join(root, BUILD_PLAN);
  const buildPlan = existsSync(planPath) ? readFileSync(planPath, 'utf8').replace(/\r\n/g, '\n') : '';
  const problems = checkApprovals({ proposals, questions, buildPlan });
  if (problems.length === 0) {
    console.log(`Approvals OK (${proposals.length} proposals, ${questions.length} questions).`);
    return 0;
  }
  console.error('Approval check FAILED:');
  for (const p of problems) console.error(`  ${p}`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
