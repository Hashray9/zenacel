// Small helpers shared by the check and automation scripts. No dependencies.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

/** Run git in `cwd` and return trimmed stdout. Throws on failure. */
export function git(args, cwd = process.cwd()) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd();
}

/** Absolute path of the repository root that contains `cwd`. */
export function repoRoot(cwd = process.cwd()) {
  return git(['rev-parse', '--show-toplevel'], cwd);
}

/** Files git knows about plus new files that are not ignored, as forward-slash paths. */
export function listRepoFiles(root = repoRoot()) {
  const out = git(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], root);
  const seen = new Set();
  for (const p of out.split('\0')) if (p) seen.add(p);
  return [...seen].sort();
}

/** Read a text file. Null for binary, missing (deleted but listed) and files above `maxBytes`. */
export function readText(root, relPath, maxBytes = 2 * 1024 * 1024) {
  const abs = path.join(root, relPath);
  let size;
  try {
    size = statSync(abs).size;
  } catch {
    return null;
  }
  if (size > maxBytes) return null;
  const buf = readFileSync(abs);
  if (buf.subarray(0, Math.min(buf.length, 8000)).includes(0)) return null;
  return buf.toString('utf8').replace(/\r\n/g, '\n');
}
