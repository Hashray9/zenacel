#!/usr/bin/env node
// PR tools for builders and the PR agent (REST only; works in cloud sessions).
//
//   open          --title T (--body-file F | --body B) [--draft] [--head BRANCH]
//   ready         --pr N (--body-file F | --body B)   draft -> ready PR with label agent-review
//   rereview      --pr N                                after fixing: back to the PR agent
//   comment       --pr N (--body-file F | --body B)
//   verdict       --pr N --verdict APPROVE|CHANGES (--body-file F | --body B) [--sha S]
//   label         --pr N --add a,b
//   unlabel       --pr N --label x
//   human-approve --pr N                                ONLY when the owner's own message says "approve PR #N"
//   dispatch-ci   [--ref main]
//   ensure-labels
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { git } from '../lib/repo.mjs';
import * as gh from './github.mjs';

function opt(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 ? process.argv[i + 1] : undefined;
}

function body() {
  const file = opt('body-file');
  if (file) return readFileSync(file, 'utf8');
  const text = opt('body');
  if (text !== undefined) return text;
  throw new Error('give --body-file F or --body B');
}

/**
 * The owner said "approve PR #N" (their own message, in a session). The PR gets
 * `human-approved` (lifts policy objections) and loses `needs-human` (the gate
 * refuses any PR that still carries it), then goes back to the PR agent.
 * Every other check still applies. `client` is the GitHub module, or a fake in tests.
 */
export function humanApprove(n, client = gh) {
  client.addLabels(n, ['human-approved']);
  client.removeLabel(n, 'needs-human');
  client.addLabels(n, ['agent-review']);
  client.createComment(
    n,
    `${client.AUTOMATION_MARKER}\nThe owner approved this PR in a session ("approve PR #${n}"). ` +
      'Policy objections are lifted and the "needs-human" label is removed; the PR goes back to the PR agent. ' +
      'Every other check still applies.',
  );
}

function prNumber() {
  const n = Number(opt('pr'));
  if (!n) throw new Error('give --pr N');
  return n;
}

const commands = {
  open() {
    const head = opt('head') ?? git(['rev-parse', '--abbrev-ref', 'HEAD']);
    const pr = gh.createPR({ title: opt('title'), head, body: body(), draft: process.argv.includes('--draft') });
    console.log(`Opened ${pr.draft ? 'draft ' : ''}PR #${pr.number}: ${pr.html_url}`);
  },

  // REST cannot turn a draft into a ready PR (GraphQL only, blocked in cloud
  // sessions). So: close the draft and open a ready PR from the same branch.
  ready() {
    const n = prNumber();
    const pr = gh.getPR(n);
    const text = body();
    if (!pr.draft) {
      gh.updatePR(n, { body: text });
      gh.removeLabel(n, 'changes-needed');
      gh.addLabels(n, ['agent-review']);
      console.log(`PR #${n} updated and labelled agent-review.`);
      return;
    }
    gh.updatePR(n, { state: 'closed' }); // GitHub refuses a second open PR from the same branch
    let ready;
    try {
      ready = gh.createPR({ title: pr.title, head: pr.head.ref, base: pr.base.ref, body: `${text}\n\nReplaces draft #${n}.` });
    } catch (err) {
      gh.updatePR(n, { state: 'open' });
      throw new Error(`could not open the ready PR; draft #${n} was reopened. ${err.message}`);
    }
    gh.createComment(n, `${gh.AUTOMATION_MARKER}\nSuperseded by ready PR #${ready.number}.`);
    const laneLabels = pr.labels.map((l) => l.name).filter((l) => l.startsWith('lane-'));
    gh.addLabels(ready.number, ['agent-review', ...laneLabels]);
    console.log(`Ready PR #${ready.number} opened (draft #${n} closed): ${ready.html_url}`);
  },

  rereview() {
    const n = prNumber();
    gh.removeLabel(n, 'changes-needed');
    gh.addLabels(n, ['agent-review']);
    console.log(`PR #${n} sent back to the PR agent.`);
  },

  comment() {
    const n = prNumber();
    gh.createComment(n, `${gh.AUTOMATION_MARKER}\n${body()}`);
    console.log(`Commented on #${n}.`);
  },

  verdict() {
    const n = prNumber();
    const verdict = opt('verdict');
    if (!['APPROVE', 'CHANGES'].includes(verdict)) throw new Error('--verdict must be APPROVE or CHANGES');
    const sha = opt('sha') ?? gh.getPR(n).head.sha;
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('sha must be a full 40-character commit id');
    gh.createComment(n, `<!-- pr-agent:verdict sha=${sha} verdict=${verdict} -->\n${body()}`);
    console.log(`Verdict ${verdict} recorded on #${n} for ${sha.slice(0, 7)}.`);
  },

  label() {
    const n = prNumber();
    const labels = (opt('add') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    gh.addLabels(n, labels);
    console.log(`Labelled #${n}: ${labels.join(', ')}`);
  },

  unlabel() {
    const n = prNumber();
    gh.removeLabel(n, opt('label'));
    console.log(`Removed "${opt('label')}" from #${n}.`);
  },

  'human-approve'() {
    const n = prNumber();
    humanApprove(n);
    console.log(`#${n} labelled human-approved, "needs-human" removed, back to the PR agent.`);
  },

  'dispatch-ci'() {
    const ref = opt('ref') ?? 'main';
    gh.dispatchWorkflow(gh.CI_WORKFLOW, ref);
    console.log(`CI started on ${ref}.`);
  },

  'ensure-labels'() {
    const created = gh.ensureLabels();
    console.log(created.length ? `Created labels: ${created.join(', ')}` : 'All labels exist.');
  },
};

function main() {
  const cmd = process.argv[2];
  if (!commands[cmd]) {
    console.error(`usage: pr-tools.mjs <${Object.keys(commands).join('|')}> [options]`);
    return 2;
  }
  try {
    commands[cmd]();
    return 0;
  } catch (err) {
    console.error(err.message);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
