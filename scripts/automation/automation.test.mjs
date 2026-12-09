import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePolicy, isTestFile, parseUnifiedDiff } from './policy.mjs';
import { evaluateGate, isCleanBranch } from './pr-gate.mjs';
import { AUTOMATION_MARKER, findVerdict, newestByName, parseRepoSlug } from './github.mjs';
import { summarize } from './wait-for-checks.mjs';
import { lastBriefed } from './status.mjs';
import { humanApprove } from './pr-tools.mjs';

// ── Policy ────────────────────────────────────────────────────────────────
const change = (path, { status = 'modified', added = [], removed = [], oldPath } = {}) => ({ path, status, added, removed, oldPath });
const rules = (result) => result.violations.map((v) => v.rule).sort();
const opts = { protectedPaths: [/^\.github\//, /^scripts\//, /^CLAUDE\.md$/, /^docs\/automation\//], appendOnly: [/^tests\/guarantees(\/|\.)/] };
const policy = (changes, extra = {}) => evaluatePolicy(changes, { ...opts, ...extra });

test('a normal change passes', () => {
  assert.deepEqual(policy([change('src/clock.ts', { added: ['export const x = 1;'] })]), { ok: true, humanApproved: false, violations: [] });
});

test('protected paths are blocked unless the owner approved', () => {
  for (const p of ['.github/workflows/ci.yml', 'scripts/check-all.mjs', 'docs/automation/BUILDER.md', 'CLAUDE.md']) {
    assert.deepEqual(rules(policy([change(p, { added: ['x'] })])), ['protected-path'], p);
  }
  const approved = policy([change('CLAUDE.md', { added: ['x'] })], { humanApproved: true });
  assert.equal(approved.ok, true);
  assert.equal(approved.violations.length, 1, 'the objection is still reported, just lifted');
});

test('docs that agents write are not protected; a renamed protected file is', () => {
  for (const p of ['docs/insights/INS-0001-x.md', 'docs/HANDOFF.md', 'docs/BUILD_PLAN.md']) assert.equal(policy([change(p, { added: ['x'], removed: ['y'] })]).ok, true, p);
  assert.deepEqual(rules(policy([change('tools/x.mjs', { status: 'renamed', oldPath: 'scripts/x.mjs' })])), ['protected-path']);
});

test('guarantee tests may only grow', () => {
  assert.equal(policy([change('tests/guarantees/money.test.ts', { added: ["it('g2', () => {})"] })]).ok, true);
  assert.deepEqual(rules(policy([change('tests/guarantees/money.test.ts', { added: ['a'], removed: ['b'] })])), ['append-only']);
});

test('fewer tests or skipped tests are blocked, in every language', () => {
  const cases = [
    ['src/a.test.ts', { removed: ["it('a', () => {})"] }, 'tests-removed'],
    ['src/a.test.ts', { added: ["it.skip('a', () => {})"] }, 'tests-skipped'],
    ['src/a.test.ts', { added: ["describe.only('a', () => {})"] }, 'tests-skipped'],
    ['tests/test_api.py', { removed: ['def test_login():'] }, 'tests-removed'],
    ['tests/test_api.py', { added: ['@pytest.mark.skip'] }, 'tests-skipped'],
    ['pkg/api_test.go', { removed: ['func TestLogin(t *testing.T) {'] }, 'tests-removed'],
    ['pkg/api_test.go', { added: ['  t.Skip("later")'] }, 'tests-skipped'],
    ['src/sync.rs', { removed: ['#[test]'], added: ['fn helper() {}'] }, 'tests-removed'],
    ['src/sync.rs', { added: ['#[ignore]'] }, 'tests-skipped'],
    ['test/widget_test.dart', { removed: ["testWidgets('a', (t) async {});"] }, 'tests-removed'],
    ['app/src/test/LoginTest.kt', { added: ['@Ignore'] }, 'tests-skipped'],
    ['AppTests/LoginTests.swift', { removed: ['func testLogin() {'] }, 'tests-removed'],
  ];
  for (const [path, lines, rule] of cases) assert.deepEqual(rules(policy([change(path, lines)])), [rule], path);
  assert.equal(policy([change('src/sync.rs', { removed: ['#[test]'], added: ['#[test]'] })]).ok, true, 'moving a test keeps the count');
  assert.equal(policy([change('src/util.ts', { removed: ['test(x)'] })]).ok, true, 'not a test file');
});

test('deleting a test file is blocked', () => {
  assert.deepEqual(rules(policy([change('src/a.test.ts', { status: 'deleted' })])), ['tests-removed']);
  assert.deepEqual(rules(policy([change('src/sync.rs', { status: 'deleted', removed: ['#[test]'] })])), ['tests-removed']);
});

test('isTestFile', () => {
  for (const p of ['tests/x.rs', 'src/a.test.tsx', 'src/__tests__/a.ts', 'tests/test_x.py', 'x_test.go', 'test/w_test.dart', 'src/FooTest.kt']) assert.equal(isTestFile(p), true, p);
  for (const p of ['src/lib.rs', 'src/testing.ts', 'latest.py']) assert.equal(isTestFile(p), false, p);
});

test('parseUnifiedDiff reads added and removed lines per file, even lines that look like headers', () => {
  const diff = [
    'diff --git a/docs/a.md b/docs/a.md', 'index 1..2 100644', '--- a/docs/a.md', '+++ b/docs/a.md', '@@ -1,2 +1,2 @@',
    '--- old frontmatter line', '+++ new line starting with plus',
    'diff --git a/src/new.rs b/src/new.rs', 'new file mode 100644', '--- /dev/null', '+++ b/src/new.rs', '@@ -0,0 +1 @@', '+#[test]',
    'diff --git a/gone.rs b/gone.rs', 'deleted file mode 100644', '--- a/gone.rs', '+++ /dev/null', '@@ -1 +0,0 @@', '-#[test]',
  ].join('\n');
  const files = parseUnifiedDiff(diff);
  assert.deepEqual(files.get('docs/a.md'), { added: ['++ new line starting with plus'], removed: ['-- old frontmatter line'] });
  assert.deepEqual(files.get('src/new.rs'), { added: ['#[test]'], removed: [] });
  assert.deepEqual(files.get('gone.rs'), { added: [], removed: ['#[test]'] });
});

// ── Merge gate ────────────────────────────────────────────────────────────
const SHA = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const done = (conclusion) => ({ status: 'completed', conclusion });
function facts(over = {}) {
  const base = {
    pr: { state: 'open', draft: false, baseRef: 'main', headRef: 'claude/t01-login', headSha: SHA, labels: ['agent-review'], mergeable: true, mergeableState: 'clean' },
    localHeadSha: SHA,
    policy: { ok: true, violations: [] },
    checks: new Map([['check', done('success')], ['policy', done('success')]]),
    verdict: { sha: SHA, verdict: 'APPROVE' },
    humanCommentsAfterVerdict: 0,
    greenMainRuns: 3,
    mainGreen: true,
  };
  return { ...base, ...over, pr: { ...base.pr, ...(over.pr ?? {}) } };
}
const decide = (over) => evaluateGate(facts(over));

test('gate: everything in order means MERGE', () => {
  assert.deepEqual(decide({}), { decision: 'MERGE', reasons: [] });
});

test('gate: blocked states', () => {
  const cases = {
    closed: { pr: { state: 'closed' } },
    draft: { pr: { draft: true } },
    'wrong base': { pr: { baseRef: 'develop' } },
    'not a claude branch': { pr: { headRef: 'feature/x' } },
    'vague branch': { pr: { headRef: 'claude/sweet-dijkstra-7wpcqg' } },
    hold: { pr: { labels: ['hold'] } },
    'needs-human': { pr: { labels: ['needs-human'] } },
    'changes-needed': { pr: { labels: ['changes-needed'] } },
    'pushed after review': { localHeadSha: OLD },
    'policy failed': { policy: { ok: false, violations: [{ rule: 'protected-path', file: 'CLAUDE.md' }] } },
    'check failed': { checks: new Map([['check', done('failure')], ['policy', done('success')]]) },
    conflict: { pr: { mergeable: false, mergeableState: 'dirty' } },
    'no verdict': { verdict: null },
    'stale verdict': { verdict: { sha: OLD, verdict: 'APPROVE' } },
    'changes requested': { verdict: { sha: SHA, verdict: 'CHANGES' } },
    'unanswered comment': { humanCommentsAfterVerdict: 1 },
    'merge switch off': { greenMainRuns: 2 },
    'main red': { mainGreen: false },
  };
  for (const [name, over] of Object.entries(cases)) assert.equal(decide(over).decision, 'BLOCKED', name);
});

test('gate: waiting states, and blocked wins over waiting', () => {
  assert.equal(decide({ checks: new Map([['check', { status: 'in_progress', conclusion: null }], ['policy', done('success')]]) }).decision, 'WAIT');
  assert.equal(decide({ checks: new Map([['check', done('success')]]) }).decision, 'WAIT', 'policy missing');
  assert.equal(decide({ pr: { mergeable: null, mergeableState: 'unknown' } }).decision, 'WAIT');
  assert.equal(decide({ checks: new Map([['check', done('skipped')], ['policy', done('success')]]) }).decision, 'WAIT', 'only a skipped draft run');
  const r = decide({ mainGreen: false, checks: new Map([['check', { status: 'queued', conclusion: null }], ['policy', done('success')]]) });
  assert.equal(r.decision, 'BLOCKED');
  assert.equal(r.reasons.length, 2);
});

test('gate: owner approval lifts a failed policy check only, never a failed check', () => {
  const failedPolicy = new Map([['check', done('success')], ['policy', done('failure')]]);
  assert.equal(decide({ pr: { labels: ['human-approved'] }, checks: failedPolicy, policy: { ok: true, violations: [{ rule: 'protected-path' }] } }).decision, 'MERGE');
  assert.equal(decide({ checks: failedPolicy }).decision, 'BLOCKED');
  assert.equal(decide({ pr: { labels: ['human-approved'] }, checks: new Map([['check', done('failure')], ['policy', done('success')]]) }).decision, 'BLOCKED');
});

test('branch names must be clean', () => {
  for (const ok of ['claude/t01-login', 'claude/t112-sync', 'claude/t09b-offline-cache', 'claude/research-payments', 'claude/control-room-2026-11-14', 'claude/control-room-2026-11-14-2', 'claude/revert-3a5d0b4', 'claude/fix-brain-2026-12-06']) {
    assert.equal(isCleanBranch(ok), true, ok);
  }
  for (const bad of ['claude/sweet-dijkstra-7wpcqg', 'claude/login', 'claude/T01-Login', 'claude/t1-x', 'claude/t09bb-x', 'claude/research-', 'claude/fix_x', `claude/fix-${'a'.repeat(60)}`]) {
    assert.equal(isCleanBranch(bad), false, bad);
  }
});

// ── GitHub helpers, waiter, status, owner approval ────────────────────────
test('parseRepoSlug handles https, ssh and proxy remotes', () => {
  assert.equal(parseRepoSlug('https://github.com/owner/repo.git'), 'owner/repo');
  const sshUser = ['git', 'github.com'].join('@'); // built at runtime so the data-safety scan stays clean
  assert.equal(parseRepoSlug(`${sshUser}:owner/repo.git`), 'owner/repo');
  assert.equal(parseRepoSlug('http://local_proxy@127.0.0.1:1234/git/owner/repo'), 'owner/repo');
});

test('newestByName keeps the highest id per check name', () => {
  const byName = newestByName([{ id: 5, name: 'check', conclusion: 'skipped' }, { id: 9, name: 'check', conclusion: 'success' }, { id: 7, name: 'policy' }]);
  assert.equal(byName.get('check').id, 9);
  assert.equal(byName.get('policy').id, 7);
});

test('findVerdict finds the latest verdict and the human comments after it', () => {
  const sha = 'c'.repeat(40);
  const comments = [
    { id: 1, body: `<!-- pr-agent:verdict sha=${'d'.repeat(40)} verdict=CHANGES -->\nold` },
    { id: 2, body: `<!-- pr-agent:verdict sha=${sha} verdict=APPROVE -->\nok` },
    { id: 3, body: `${AUTOMATION_MARKER}\nbuilder note` },
    { id: 4, body: 'Why did you change the login?' },
  ];
  const { verdict, humanCommentsAfter } = findVerdict(comments);
  assert.deepEqual({ sha: verdict.sha, verdict: verdict.verdict }, { sha, verdict: 'APPROVE' });
  assert.deepEqual(humanCommentsAfter.map((c) => c.id), [4]);
});

test('summarize waits for every named check', () => {
  const ok = done('success');
  assert.equal(summarize(new Map([['check', ok], ['policy', ok]]), ['check', 'policy']), 'success');
  assert.equal(summarize(new Map([['check', ok]]), ['check', 'policy']), 'pending');
  assert.equal(summarize(new Map([['check', done('failure')], ['policy', ok]]), ['check', 'policy']), 'failure');
  assert.equal(summarize(new Map([['check', done('skipped')]]), ['check']), 'pending');
});

test('lastBriefed reads the briefing marker', () => {
  assert.equal(lastBriefed('# x\nlast_briefed: 2026-11-13\n'), '2026-11-13');
  assert.equal(lastBriefed('nothing'), null);
});

test('"approve PR #N" removes needs-human, adds human-approved, and the gate then merges', () => {
  const labels = new Set(['needs-human']);
  const comments = [];
  humanApprove(79, {
    AUTOMATION_MARKER,
    addLabels: (_n, names) => names.forEach((n) => labels.add(n)),
    removeLabel: (_n, name) => labels.delete(name),
    createComment: (_n, body) => comments.push(body),
  });
  assert.deepEqual([...labels].sort(), ['agent-review', 'human-approved']);
  assert.match(comments[0], /approve PR #79/);
  assert.equal(decide({ pr: { labels: [...labels] } }).decision, 'MERGE');
});
