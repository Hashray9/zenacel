#!/usr/bin/env node
// Print the next free id or agent name.
//   node scripts/knowledge/next-id.mjs insight|question|proposal|decision|join
//   node scripts/knowledge/next-id.mjs agent builder|explorer|controlroom|architect|brainkeeper|<lane>builder
//
// Numbers already used on other sessions' open `origin/claude/*` branches count
// too, not only main's, so two sessions working at once do not pick the same
// number. Run `git fetch origin` first. An abandoned branch can leave a gap: harmless.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../lib/repo.mjs';
import { KINDS, idsInFileNames, loadEntries, nextAgentName, nextId } from './lib.mjs';

export const REGISTRY = 'docs/agents/REGISTRY.md';

function git(root, args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

function claudeBranches(root) {
  const out = git(root, ['for-each-ref', '--format=%(refname)', 'refs/remotes/origin/claude/']);
  return out ? out.split('\n').filter(Boolean) : [];
}

function main() {
  const [kind, role] = process.argv.slice(2);
  const root = repoRoot();
  const branches = claudeBranches(root);
  if (kind === 'agent') {
    const file = path.join(root, REGISTRY);
    const texts = [existsSync(file) ? readFileSync(file, 'utf8') : ''];
    for (const ref of branches) texts.push(git(root, ['show', `${ref}:${REGISTRY}`]) ?? '');
    console.log(nextAgentName(role ?? '', texts.join('\n')));
    return 0;
  }
  if (!KINDS[kind]) {
    console.error(`usage: next-id.mjs <${Object.keys(KINDS).join('|')}> | agent <role>`);
    return 2;
  }
  const taken = [...loadEntries(root, kind).entries];
  for (const ref of branches) {
    const names = git(root, ['ls-tree', '--name-only', ref, `${KINDS[kind].dir}/`]);
    if (names) taken.push(...idsInFileNames(kind, names.split('\n')));
  }
  console.log(nextId(kind, taken));
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
