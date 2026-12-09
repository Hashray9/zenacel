import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idsInFileNames, kindsFor, nextAgentName, nextId, parseFrontmatter, renderIndex, rolesFor, validateEntry } from './lib.mjs';
import { checkApprovals } from './check-approvals.mjs';
import { checkJoins, contractNames, findStandIns } from './check-joins.mjs';

test('parseFrontmatter reads key: value pairs, quotes and CRLF', () => {
  const { data, body } = parseFrontmatter('---\r\nid: P-0001\r\ntitle: "Use a queue: faster"\r\n---\r\n\r\nBody text\r\n');
  assert.deepEqual(data, { id: 'P-0001', title: 'Use a queue: faster' });
  assert.equal(body.trim(), 'Body text');
  assert.equal(parseFrontmatter('no frontmatter').data, null);
});

test('validateEntry catches bad ids, file names, enums and dates', () => {
  const good = { id: 'P-0001', title: 't', author: 'Explorer-001', date: '2026-11-13', status: 'proposed' };
  assert.deepEqual(validateEntry('proposal', 'P-0001-x.md', good), []);
  assert.ok(validateEntry('proposal', 'P-0002-x.md', good).some((p) => p.includes('file name')));
  assert.ok(validateEntry('proposal', 'P-1-x.md', { ...good, id: 'P-1' }).some((p) => p.includes('must look like')));
  assert.ok(validateEntry('proposal', 'P-0001-x.md', { ...good, status: 'maybe' }).some((p) => p.includes('status')));
  assert.ok(validateEntry('proposal', 'P-0001-x.md', { ...good, date: '13/11/2026' }).some((p) => p.includes('date')));
  assert.deepEqual(validateEntry('proposal', 'P-0001-x.md', null), ['missing frontmatter (--- block at the top)']);
});

test('renderIndex is deterministic and lists what awaits the owner', () => {
  const entries = [
    { file: 'P-0001-a.md', data: { id: 'P-0001', title: 'A | B', status: 'approved', author: 'Explorer-001', date: '2026-11-13', decided: '2026-11-14' } },
    { file: 'P-0002-b.md', data: { id: 'P-0002', title: 'B', status: 'proposed', author: 'Builder-002', date: '2026-11-14' } },
  ];
  const md = renderIndex('proposal', entries);
  assert.equal(md, renderIndex('proposal', entries));
  assert.match(md, /Awaiting the owner's decision:\*\* P-0002/);
  assert.match(md, /\[P-0001\]\(P-0001-a\.md\) \| A \\\| B/);
  assert.match(renderIndex('insight', []), /_None yet\._/);
});

test('nextId, ids on other open branches, and agent names', () => {
  assert.equal(nextId('proposal', []), 'P-0001');
  const onBranch = idsInFileNames('insight', ['docs/insights/INS-0051-x.md', 'docs/insights/INDEX.md', 'docs/insights/_TEMPLATE.md', 'docs/insights/P-0099-y.md']);
  assert.deepEqual(onBranch.map((e) => e.data.id), ['INS-0051']);
  assert.equal(nextId('insight', [{ data: { id: 'INS-0050' } }, ...onBranch]), 'INS-0052');
  const registry = '| Builder-001 |\n| Builder-002 |\n| Explorer-001 |';
  assert.equal(nextAgentName('builder', registry), 'Builder-003');
  assert.equal(nextAgentName('controlroom', ''), 'ControlRoom-001');
  assert.equal(nextAgentName('brainkeeper', ''), 'BrainKeeper-001');
  assert.throws(() => nextAgentName('hacker', ''));
});

test('each lane has its own builder series', () => {
  const roles = rolesFor(['front', 'back']);
  const registry = '| Builder-035 |\n| FrontBuilder-002 |\n| BackBuilder-001 |';
  assert.equal(nextAgentName('frontbuilder', registry, roles), 'FrontBuilder-003');
  assert.equal(nextAgentName('BackBuilder', registry, roles), 'BackBuilder-002');
  assert.equal(nextAgentName('builder', registry, roles), 'Builder-036', 'FrontBuilder numbers do not count as Builder numbers');
});

const prop = (id, status, extra = {}) => ({ rel: `docs/proposals/${id}-x.md`, data: { id, status, ...extra } });

test("approval rule: decisions need the owner's quoted words", () => {
  const ok = (p) => checkApprovals({ proposals: [p], questions: [], buildPlan: '' }).length;
  assert.equal(ok(prop('P-0001', 'approved', { decided: '2026-11-14', decision_quote: 'approve P-0001' })), 0);
  assert.equal(ok(prop('P-0001', 'approved', { decided: '2026-11-14', decision_quote: 'sounds good' })), 1);
  assert.equal(ok(prop('P-0001', 'approved', { decision_quote: 'approve P-0001' })), 1, 'needs a date');
  assert.equal(ok(prop('P-0002', 'rejected', { decided: '2026-11-14', decision_quote: 'approve P-0002' })), 1, 'rejection needs "reject"');
  assert.equal(ok(prop('P-0003', 'proposed', { decided: '2026-11-14' })), 1);
  assert.equal(ok(prop('P-0004', 'approved', { decided: '2026-11-14', decision_quote: 'approve P-0040' })), 1, 'the id must match exactly');
});

test('approval rule: open build-plan items may only reference approved proposals', () => {
  const proposals = [prop('P-0001', 'approved', { decided: '2026-11-14', decision_quote: 'approve P-0001' }), prop('P-0002', 'proposed')];
  const plan = ['- [ ] T-10 Offline cache (P-0001)', '- [x] T-09 Done (P-0002)', '- [ ] T-11 Images (P-0002)', '- [ ] T-12 X (P-0099)'].join('\n');
  const problems = checkApprovals({ proposals, questions: [], buildPlan: plan });
  assert.equal(problems.length, 2);
  assert.match(problems[0], /P-0002 is "proposed"/);
  assert.match(problems[1], /P-0099 does not exist/);
});

test('approval rule: answered questions need a date', () => {
  const q = { rel: 'docs/questions/Q-0001-x.md', data: { id: 'Q-0001', status: 'answered' } };
  assert.equal(checkApprovals({ proposals: [], questions: [q], buildPlan: '' }).length, 1);
  q.data.answered = '2026-11-14';
  assert.equal(checkApprovals({ proposals: [], questions: [q], buildPlan: '' }).length, 0);
});

// ── Lanes: join notes and stand-ins ───────────────────────────────────────
const lanes = ['front', 'back'];
const kinds = kindsFor(lanes);
const join = (id, status, extra = {}) => ({
  rel: `docs/joins/${id}-x.md`,
  data: { id, title: 't', author: 'FrontBuilder-001', date: '2026-12-01', status, from: 'front', next: 'back', ...extra },
});

test('join notes exist only when lanes are on', () => {
  assert.equal('join' in kindsFor([]), false);
  assert.equal('join' in kinds, true);
});

test('join notes: "next" must match the status', () => {
  const { data } = join('J-0001', 'asked');
  assert.deepEqual(validateEntry('join', 'J-0001-x.md', data, kinds), []);
  assert.ok(validateEntry('join', 'J-0001-x.md', { ...data, next: 'none' }, kinds).some((p) => p.includes('needs "next"')));
  assert.ok(validateEntry('join', 'J-0001-x.md', { ...data, status: 'in-use' }, kinds).some((p) => p.includes('next: none')));
  assert.deepEqual(validateEntry('join', 'J-0001-x.md', { ...data, status: 'in-use', next: 'none' }, kinds), []);
  assert.ok(validateEntry('join', 'J-0001-x.md', { ...data, from: 'server' }, kinds).some((p) => p.includes('from')));
});

test('join index shows what each lane is waiting for', () => {
  const md = renderIndex('join', [
    { file: 'J-0001-a.md', data: join('J-0001', 'asked').data },
    { file: 'J-0002-b.md', data: join('J-0002', 'ready', { from: 'back', next: 'front' }).data },
    { file: 'J-0003-c.md', data: join('J-0003', 'in-use', { next: 'none' }).data },
  ], kinds, lanes);
  assert.match(md, /Waiting for the front lane:\*\* J-0002\n/);
  assert.match(md, /Waiting for the back lane:\*\* J-0001\n/);
});

test('stand-ins are allowed only while their note is open', () => {
  const found = findStandIns('src/screens/Orders.tsx', 'a\n// STAND-IN J-0007: fake list until the back lane has it\nb');
  assert.deepEqual(found, [{ where: 'src/screens/Orders.tsx:2', id: 'J-0007' }]);
  const check = (status) => checkJoins({ joins: [join('J-0007', status)], standIns: found, contractSource: null });
  assert.deepEqual(check('asked'), []);
  assert.deepEqual(check('ready'), []);
  assert.match(check('in-use')[0], /replace the stand-in/);
  assert.match(check('withdrawn')[0], /replace the stand-in/);
  assert.match(checkJoins({ joins: [], standIns: found, contractSource: null })[0], /has no J-0007/);
});

test('a ready note may only name contract functions that exist', () => {
  assert.deepEqual(contractNames(' listOrders, refresh ,'), ['listOrders', 'refresh']);
  const contractSource = 'export async function listOrders() {}\nexport function writeOrder() {}';
  const pattern = '\\b(?:fn|function|def|func|const|let|async function)\\s+NAME\\b';
  const note = (status, contract) => join('J-0002', status, { from: 'back', next: 'front', contract });
  const run = (j) => checkJoins({ joins: [j], standIns: [], contractSource, contractPattern: pattern, contractFile: 'src/api.ts' });
  assert.deepEqual(run(note('ready', 'listOrders, writeOrder')), []);
  assert.match(run(note('ready', 'refreshOrders'))[0], /does not declare it/);
  assert.deepEqual(run(note('asked', 'refreshOrders')), [], 'still asked: need not exist yet');
  assert.equal(run(note('in-use', 'write')).length, 1, '"write" must not match "writeOrder"');
});
