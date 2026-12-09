#!/usr/bin/env node
// The one check command: `npm test`. Same on a laptop, in a cloud session and in CI.
// Stops at the first failure and prints a summary.
//
//   npm test                    everything
//   npm test -- --scope=docs    docs-only change: knowledge + safety + script tests (CI uses this)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import config from './project.config.mjs';
import { repoRoot } from './lib/repo.mjs';

const root = repoRoot();
const argv = process.argv.slice(2);
const scope = (argv.find((a) => a.startsWith('--scope=')) ?? `--scope=${process.env.CHECK_SCOPE ?? 'full'}`).split('=')[1];
if (!['full', 'docs'].includes(scope)) {
  console.error(`Unknown scope "${scope}" (use full or docs).`);
  process.exit(2);
}

const node = (script, ...args) => ({ cmd: process.execPath, args: [path.join(root, script), ...args] });

const steps = [
  { name: 'Knowledge indexes', ...node('scripts/knowledge/build-indexes.mjs', '--check') },
  { name: 'Proposal approvals', ...node('scripts/knowledge/check-approvals.mjs') },
  { name: 'Join notes and stand-ins', ...node('scripts/knowledge/check-joins.mjs') },
  { name: 'Project rules', ...node('scripts/check-rules.mjs') },
  { name: 'Lockfiles committed', ...node('scripts/check-lockfiles.mjs') },
  { name: 'Data safety', ...node('scripts/check-safety.mjs') },
  { name: 'Script tests', cmd: process.execPath, args: ['--test', 'scripts/**/*.test.mjs'] },
  ...(config.stackSteps ?? []),
];

const results = [];
let failed = false;
const started = Date.now();

for (const step of steps) {
  if (scope === 'docs' && step.heavy) {
    results.push({ name: step.name, status: 'skipped (docs-only change)' });
    continue;
  }
  if (failed) {
    results.push({ name: step.name, status: 'not run' });
    continue;
  }
  console.log(`\n▶ ${step.name}`);
  const t0 = Date.now();
  const res = spawnSync(step.cmd, step.args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' && /^(npm|npx|pnpm|yarn)$/.test(step.cmd) });
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  if (res.error?.code === 'ENOENT') {
    results.push({ name: step.name, status: `FAILED: "${step.cmd}" is not installed` });
    failed = true;
  } else if (res.status !== 0) {
    results.push({ name: step.name, status: `FAILED (${secs}s)` });
    failed = true;
  } else {
    results.push({ name: step.name, status: `ok (${secs}s)` });
  }
}

const width = Math.max(...results.map((r) => r.name.length));
console.log(`\n── Summary (scope: ${scope}, ${((Date.now() - started) / 1000).toFixed(1)}s) ──`);
for (const r of results) console.log(`  ${r.name.padEnd(width)}  ${r.status}`);
console.log(failed ? '\nRESULT: FAILED' : '\nRESULT: PASSED');
process.exit(failed ? 1 : 0);
