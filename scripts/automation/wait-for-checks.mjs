#!/usr/bin/env node
// Wait (in one call, no turn-by-turn polling) for named checks on a commit.
//   node scripts/automation/wait-for-checks.mjs --sha S [--checks check,policy] [--timeout 570] [--interval 20]
// Exit codes: 0 all succeeded, 1 a check failed, 2 timed out (call again).
// Cloud sessions cut a command at 10 minutes: keep --timeout under 580.
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import * as gh from './github.mjs';

function opt(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

/** @returns {'success'|'failure'|'pending'} */
export function summarize(byName, names) {
  let pending = false;
  for (const name of names) {
    const run = byName.get(name);
    if (!run || run.status !== 'completed') {
      pending = true;
      continue;
    }
    if (run.conclusion === 'skipped') pending = true;
    else if (run.conclusion !== 'success') return 'failure';
  }
  return pending ? 'pending' : 'success';
}

async function main() {
  const sha = opt('sha');
  if (!sha) {
    console.error('usage: wait-for-checks.mjs --sha S [--checks a,b] [--timeout SECONDS]');
    return 2;
  }
  const names = opt('checks', 'check,policy').split(',').map((s) => s.trim()).filter(Boolean);
  const deadline = Date.now() + Number(opt('timeout', '570')) * 1000;
  const interval = Number(opt('interval', '20')) * 1000;
  for (;;) {
    const byName = gh.newestByName(gh.listCheckRuns(sha));
    const state = summarize(byName, names);
    const line = names
      .map((n) => {
        const r = byName.get(n);
        return `${n}=${r ? (r.status === 'completed' ? r.conclusion : r.status) : 'missing'}`;
      })
      .join(' ');
    console.log(`[${new Date().toISOString().slice(11, 19)}] ${sha.slice(0, 7)} ${line}`);
    if (state === 'success') return 0;
    if (state === 'failure') return 1;
    if (Date.now() + interval > deadline) {
      console.log('Timed out; call again to keep waiting.');
      return 2;
    }
    await sleep(interval);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = await main();
}
