#!/usr/bin/env node
// Rebuild the INDEX.md of every knowledge folder.
//   node scripts/knowledge/build-indexes.mjs          write the indexes
//   node scripts/knowledge/build-indexes.mjs --check  fail if any is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../lib/repo.mjs';
import { KINDS, loadEntries, renderIndex } from './lib.mjs';

function main() {
  const check = process.argv.includes('--check');
  const root = repoRoot();
  let failed = false;
  for (const kind of Object.keys(KINDS)) {
    const { entries, errors } = loadEntries(root, kind);
    for (const e of errors) {
      console.error(`  ${e}`);
      failed = true;
    }
    const target = path.join(root, KINDS[kind].dir, 'INDEX.md');
    const wanted = renderIndex(kind, entries);
    const current = existsSync(target) ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current === wanted) continue;
    if (check) {
      console.error(`  ${KINDS[kind].dir}/INDEX.md is out of date: run "npm run knowledge:index" and commit it`);
      failed = true;
    } else {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, wanted);
      console.log(`Updated ${KINDS[kind].dir}/INDEX.md`);
    }
  }
  if (failed) {
    console.error('Knowledge docs check FAILED.');
    return 1;
  }
  console.log(check ? 'Knowledge indexes OK.' : 'Knowledge indexes up to date.');
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
