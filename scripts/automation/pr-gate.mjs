#!/usr/bin/env node
// The merge gate. A pure function decides MERGE / WAIT / BLOCKED from facts;
// no agent merges on judgement.
//   node scripts/automation/pr-gate.mjs --pr N            print the decision
//   node scripts/automation/pr-gate.mjs --pr N --merge    merge if MERGE (pinned to the reviewed sha)
// Exit codes: 0 MERGE, 10 WAIT, 20 BLOCKED.
import { pathToFileURL } from 'node:url';
import config from '../project.config.mjs';
import { git } from '../lib/repo.mjs';
import * as gh from './github.mjs';
import { collectChanges, evaluatePolicy } from './policy.mjs';

export const REQUIRED_CHECKS = ['check', 'policy'];
export const MERGE_SWITCH_RUNS = config.mergeSwitchRuns ?? 3;
export const BRANCH_PREFIX = 'claude/';

/**
 * Clean pipeline branch names (vague auto-generated names are refused):
 *   claude/t01-login-screen        a build-plan task
 *   claude/t09b-offline-cache      a part of one (one lowercase letter after the number)
 *   claude/research-payments       an Explorer's research
 *   claude/control-room-2026-11-14 Control Room records (optional -2, -3)
 *   claude/revert-3a5d0b4          the PR agent's revert
 *   claude/fix-ready-command       an owner-requested fix outside the queue (also brain updates)
 */
const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
export const BRANCH_RE = new RegExp(
  `^claude/(?:t\\d{2,3}[a-z]?-${SLUG}|research-${SLUG}|control-room-\\d{4}-\\d{2}-\\d{2}(?:-\\d+)?|revert-[0-9a-f]{7,12}|fix-${SLUG})$`,
);
export const BRANCH_MAX = 60;

export function isCleanBranch(name) {
  return name.length <= BRANCH_MAX && BRANCH_RE.test(name);
}

/**
 * @param {object} f facts: pr {state, draft, baseRef, headRef, headSha, labels, mergeable, mergeableState},
 *   localHeadSha, policy {ok, violations}, checks Map(name -> {status, conclusion}) newest run per name,
 *   verdict {sha, verdict}|null, humanCommentsAfterVerdict, greenMainRuns, mainGreen (null = unknown)
 */
export function evaluateGate(f) {
  const blocked = [];
  const waiting = [];
  const { pr } = f;
  const humanApproved = pr.labels.includes('human-approved');

  if (pr.state !== 'open') blocked.push(`PR is ${pr.state}`);
  if (pr.draft) blocked.push('PR is a draft');
  if (pr.baseRef !== 'main') blocked.push(`base is "${pr.baseRef}", not main`);
  if (!pr.headRef.startsWith(BRANCH_PREFIX)) blocked.push(`branch "${pr.headRef}" does not start with ${BRANCH_PREFIX}`);
  else if (!isCleanBranch(pr.headRef)) {
    blocked.push(`branch "${pr.headRef}" is not a clean name (claude/t01-<what>, claude/t09b-<what>, claude/research-<topic>, claude/fix-<what>): push the same commits to a clean branch and open a new PR (renaming the branch on GitHub would close this PR)`);
  }
  for (const label of ['hold', 'needs-human', 'changes-needed']) {
    if (pr.labels.includes(label)) blocked.push(`label "${label}" is set`);
  }
  if (f.localHeadSha !== pr.headSha) blocked.push('local checkout is not the PR head (something was pushed after the review)');
  if (!f.policy.ok) blocked.push(`policy: ${f.policy.violations.map((v) => `${v.rule} ${v.file}`).join('; ')}`);

  for (const name of REQUIRED_CHECKS) {
    const run = f.checks.get(name);
    if (!run) waiting.push(`check "${name}" has not run on this commit`);
    else if (run.status !== 'completed') waiting.push(`check "${name}" is ${run.status}`);
    else if (run.conclusion === 'success') {
      // fine
    } else if (name === 'policy' && humanApproved && f.policy.ok) {
      // the owner approved this PR; the gate re-ran policy with that approval
    } else if (run.conclusion === 'skipped') waiting.push(`check "${name}" was skipped (re-run CI on the ready PR)`);
    else blocked.push(`check "${name}" ${run.conclusion}`);
  }

  if (pr.mergeableState === 'dirty' || pr.mergeable === false) blocked.push('merge conflict with main');
  else if (pr.mergeable === null || pr.mergeableState === 'unknown') waiting.push('GitHub is still computing mergeability');

  if (!f.verdict) blocked.push('no review verdict for this PR');
  else if (f.verdict.sha !== pr.headSha) blocked.push('the review verdict is for an older commit');
  else if (f.verdict.verdict !== 'APPROVE') blocked.push('the review verdict asks for changes');
  if (f.humanCommentsAfterVerdict > 0) blocked.push(`${f.humanCommentsAfterVerdict} comment(s) after the verdict need an answer`);

  if (f.greenMainRuns < MERGE_SWITCH_RUNS) blocked.push(`merge switch is off: main has ${f.greenMainRuns}/${MERGE_SWITCH_RUNS} green CI runs`);
  if (f.mainGreen === false) blocked.push('main is red: fix or revert first');

  if (blocked.length) return { decision: 'BLOCKED', reasons: [...blocked, ...waiting] };
  if (waiting.length) return { decision: 'WAIT', reasons: waiting };
  return { decision: 'MERGE', reasons: [] };
}

export function gatherFacts(n) {
  const raw = gh.getPR(n);
  const pr = {
    number: raw.number,
    title: raw.title,
    state: raw.merged ? 'merged' : raw.state,
    draft: Boolean(raw.draft),
    baseRef: raw.base.ref,
    headRef: raw.head.ref,
    headSha: raw.head.sha,
    labels: raw.labels.map((l) => l.name),
    mergeable: raw.mergeable,
    mergeableState: raw.mergeable_state,
  };
  const policy = evaluatePolicy(collectChanges(`origin/${pr.baseRef}`, 'HEAD'), { humanApproved: pr.labels.includes('human-approved') });
  const { verdict, humanCommentsAfter } = gh.findVerdict(gh.listComments(n));
  const completed = gh.listMainRuns(50).filter((r) => r.status === 'completed');
  return {
    pr,
    localHeadSha: git(['rev-parse', 'HEAD']),
    policy,
    checks: gh.newestByName(gh.listCheckRuns(pr.headSha)),
    verdict,
    humanCommentsAfterVerdict: humanCommentsAfter.length,
    greenMainRuns: completed.filter((r) => r.conclusion === 'success').length,
    mainGreen: completed.length ? completed[0].conclusion === 'success' : null,
  };
}

function main() {
  const i = process.argv.indexOf('--pr');
  const n = Number(process.argv[i + 1]);
  if (i === -1 || !n) {
    console.error('usage: pr-gate.mjs --pr N [--merge]');
    return 2;
  }
  const facts = gatherFacts(n);
  const result = evaluateGate(facts);
  console.log(JSON.stringify({ pr: n, sha: facts.pr.headSha, ...result }, null, 2));
  if (result.decision !== 'MERGE') return result.decision === 'WAIT' ? 10 : 20;
  if (process.argv.includes('--merge')) {
    gh.mergePR(n, facts.pr.headSha, `${facts.pr.title} (#${n})`);
    try {
      gh.addLabels(n, ['pr-agent:merged']);
    } catch {
      // cosmetic only
    }
    console.log(`Merged #${n} at ${facts.pr.headSha}.`);
  }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
