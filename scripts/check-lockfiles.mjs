#!/usr/bin/env node
// Every package.json that lists libraries must have a committed lockfile, in
// its own folder or a parent folder (workspaces keep one at the top).
// Without it CI's `npm ci` fails, and every install can pull different versions.
// Fix: run `npm install` in that folder and commit the lockfile (never git-ignore it).
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { listRepoFiles, readText, repoRoot } from './lib/repo.mjs';

export const LOCKFILES = ['package-lock.json', 'npm-shrinkwrap.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb'];
const DEP_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies'];

/**
 * @param {string[]} files repo paths (forward slashes)
 * @param {(file: string) => string | null} read returns a file's text
 * @returns {{ file: string, message: string }[]}
 */
export function findMissingLockfiles(files, read) {
  const present = new Set(files);
  const problems = [];
  for (const file of files) {
    if (path.posix.basename(file) !== 'package.json' || file.split('/').includes('node_modules')) continue;
    let pkg;
    try {
      pkg = JSON.parse(read(file) ?? '{}');
    } catch {
      problems.push({ file, message: 'is not valid JSON' });
      continue;
    }
    const hasLibraries = DEP_FIELDS.some((f) => pkg[f] && Object.keys(pkg[f]).length > 0);
    if (!hasLibraries) continue;
    let dir = path.posix.dirname(file);
    let found = false;
    for (;;) {
      if (LOCKFILES.some((l) => present.has(dir === '.' ? l : `${dir}/${l}`))) {
        found = true;
        break;
      }
      if (dir === '.') break;
      dir = path.posix.dirname(dir);
    }
    if (!found) {
      problems.push({ file, message: 'lists libraries but no lockfile is committed: run `npm install` there and commit package-lock.json' });
    }
  }
  return problems;
}

function main() {
  const root = repoRoot();
  const problems = findMissingLockfiles(listRepoFiles(root), (f) => readText(root, f));
  if (problems.length === 0) {
    console.log('Lockfiles: every package.json with libraries has one.');
    return 0;
  }
  for (const p of problems) console.error(`${p.file}: ${p.message}`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
