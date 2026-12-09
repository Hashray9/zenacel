import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findViolations, tokens } from './check-rules.mjs';
import { findPii, loadAllowlist, patternsFor } from './check-safety.mjs';
import { findMissingLockfiles } from './check-lockfiles.mjs';

test('tokens split snake_case and camelCase', () => {
  assert.deepEqual(tokens('let invoice_count = customerName;'), ['let', 'invoice', 'count', 'customer', 'name']);
  assert.deepEqual(tokens('HTTPServer'), ['http', 'server']);
});

test('project rules: words and forbidden patterns, only where the rule applies', () => {
  const rules = [
    { name: 'core-knows-no-business', files: /^core\//, words: ['invoice'], message: 'no business words in core/' },
    { name: 'deterministic-core', files: /^core\//, except: /^core\/platform\//, forbid: /Date\.now\(|Math\.random\(/, message: 'inject clock and randomness' },
  ];
  const v = findViolations([
    { path: 'core/sync.ts', content: 'const x = 1;\nconst invoiceId = 2;\nconst t = Date.now();' },
    { path: 'core/platform/clock.ts', content: 'export const now = () => Date.now();' },
    { path: 'web/invoice.ts', content: 'const invoice = Date.now();' },
    { path: 'core/render.ts', content: 'invoiced invoices' },
  ], rules);
  assert.deepEqual(v.map((x) => `${x.file}:${x.line}:${x.rule}`), ['core/sync.ts:2:core-knows-no-business', 'core/sync.ts:3:deterministic-core']);
});

// Real-looking values are built at runtime so this file itself stays clean.
const email = ['owner', '@', 'mail', '.', 'com'].join('');
const phone = ['+44 ', '7911', ' 123456'].join('');
const ghToken = ['ghp', '_', 'a'.repeat(36)].join('');
const awsKey = ['AKIA', 'ABCDEFGHIJKLMNOP'].join('');
const privateKey = ['-----BEGIN ', 'RSA PRIVATE', ' KEY-----'].join('');
const gstin = ['24', 'ABCDE', '1234', 'F', '1', 'Z', '5'].join('');

test('data safety: emails, phone numbers and secrets are found; allowed fakes pass', () => {
  const allow = loadAllowlist();
  const found = findPii([{ path: 'docs/a.md', content: `mail ${email}\ncall ${phone}\n${ghToken}\n${awsKey}\n${privateKey}` }], allow, patternsFor(['email', 'phone', 'secrets']));
  assert.deepEqual(found.map((f) => f.kind).sort(), ['AWS access key', 'GitHub token', 'email', 'phone number', 'private key']);
  const clean = findPii([{ path: 'docs/a.md', content: 'mail dev@example.com, call +1 555 010 0000, version 1.2.3, id 1731490000123' }], allow, patternsFor(['email', 'phone', 'secrets']));
  assert.deepEqual(clean, []);
});

test('data safety: country presets are off unless switched on', () => {
  const allow = loadAllowlist();
  assert.deepEqual(findPii([{ path: 'a.md', content: `GST ${gstin}` }], allow, patternsFor(['email'])), []);
  assert.equal(findPii([{ path: 'a.md', content: `GST ${gstin}` }], allow, patternsFor(['india-ids'])).length, 1);
  assert.throws(() => patternsFor(['nope']));
});

test('data safety: images only in allowed folders', () => {
  const found = findPii([{ path: 'order form.jpeg', content: null }, { path: 'docs/images/flow.png', content: null }, { path: 'public/logo.png', content: null }], loadAllowlist());
  assert.deepEqual(found.map((f) => f.file), ['order form.jpeg']);
});

test('lockfiles: a package.json with libraries needs a lockfile here or in a parent folder', () => {
  const pkgs = {
    'package.json': JSON.stringify({ scripts: { test: 'node x' } }),
    'web/package.json': JSON.stringify({ dependencies: { react: '^19.0.0' } }),
    'tools/package.json': JSON.stringify({ devDependencies: { vitest: '^3.0.0' } }),
    'mono/package.json': JSON.stringify({ workspaces: ['apps/*'], devDependencies: { turbo: '^2.0.0' } }),
    'mono/apps/site/package.json': JSON.stringify({ dependencies: { astro: '^5.0.0' } }),
    'broken/package.json': '{ not json',
  };
  const files = [...Object.keys(pkgs), 'web/package-lock.json', 'mono/pnpm-lock.yaml', 'node_modules/x/package.json'];
  const found = findMissingLockfiles(files, (f) => pkgs[f] ?? JSON.stringify({ dependencies: { a: '1' } }));
  assert.deepEqual(found.map((p) => p.file), ['tools/package.json', 'broken/package.json']);
  assert.deepEqual(findMissingLockfiles(['package.json'], () => JSON.stringify({ name: 'x' })), []);
});
