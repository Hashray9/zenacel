#!/usr/bin/env node
// Policy check: a pure judgement over a diff.
//   node scripts/automation/policy.mjs --base origin/main [--head HEAD] [--human-approved] [--json]
//
// CI and the PR agent always run the copy of this file that is on main, so a
// PR can never loosen its own judge. Protected and append-only paths come from
// scripts/project.config.mjs.
import { pathToFileURL } from 'node:url';
import config from '../project.config.mjs';
import { git } from '../lib/repo.mjs';

export const PROTECTED = config.protected;
export const APPEND_ONLY = config.appendOnly;

/**
 * How tests look in each language: `count` finds one test, `weaken` finds a
 * skipped / focused / disabled test being added. Rust tests may live in any
 * .rs file; the others only in test files.
 */
export const TEST_LANGS = [
  { ext: /\.rs$/, anyFile: true, count: /#\[\s*(?:tokio::)?test\b|#\[\s*test_case\b|\bproptest!\s*[{(]/g, weaken: /#\[\s*ignore\b/ },
  {
    ext: /\.[cm]?[jt]sx?$/,
    count: /(?:^|[^\w.])(?:it|test)\s*\(/g,
    weaken: /\b(?:it|test|describe)\.(?:skip|only|todo)\b|(?:^|[^\w.])(?:xit|xtest|xdescribe|fit|fdescribe)\s*\(/,
  },
  { ext: /\.py$/, count: /^\s*(?:async\s+)?def\s+test\w*\s*\(/g, weaken: /@pytest\.mark\.(?:skip|xfail)\b|@unittest\.skip|\bpytest\.skip\s*\(/ },
  { ext: /\.go$/, count: /^\s*func\s+(?:Test|Fuzz)\w*\s*\(/g, weaken: /\bt\.Skip(?:Now|f)?\s*\(/ },
  { ext: /\.dart$/, count: /(?:^|[^\w.])(?:test|testWidgets)\s*\(/g, weaken: /\bskip\s*:\s*(?:true|')/ },
  { ext: /\.(?:kt|java)$/, count: /@Test\b/g, weaken: /@(?:Ignore|Disabled)\b/ },
  { ext: /\.swift$/, count: /\bfunc\s+test\w*\s*\(|@Test\b/g, weaken: /\bXCTSkip\b|\.disabled\s*\(/ },
];

export function isTestFile(path) {
  return (
    /(^|\/)(tests?|__tests__|spec)\//.test(path) ||
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(path) ||
    /(^|\/)test_[^/]*\.py$|_test\.py$/.test(path) ||
    /_test\.(rs|go|dart)$/.test(path) ||
    /(Test|Tests)\.(kt|java|swift)$/.test(path)
  );
}

function count(lines, re) {
  let n = 0;
  for (const line of lines) n += (line.match(re) ?? []).length;
  return n;
}

/**
 * @param {{path: string, oldPath?: string, status: 'added'|'modified'|'deleted'|'renamed', added: string[], removed: string[]}[]} changes
 * @param {{humanApproved?: boolean, protectedPaths?: RegExp[], appendOnly?: RegExp[]}} opts
 */
export function evaluatePolicy(changes, { humanApproved = false, protectedPaths = PROTECTED, appendOnly = APPEND_ONLY } = {}) {
  const violations = [];
  const add = (rule, file, detail) => violations.push({ rule, file, detail });

  for (const c of changes) {
    const paths = [c.path, c.oldPath].filter(Boolean);
    if (paths.some((p) => protectedPaths.some((re) => re.test(p)))) add('protected-path', c.path, 'protected file changed; the owner must approve this PR');

    if (paths.some((p) => appendOnly.some((re) => re.test(p))) && (c.status === 'deleted' || c.status === 'renamed' || c.removed.length > 0)) {
      add('append-only', c.path, 'guarantee tests and saved failure cases may only grow');
    }

    const lang = TEST_LANGS.find((l) => l.ext.test(c.path));
    const testish = isTestFile(c.path) || Boolean(lang?.anyFile);

    if (c.status === 'deleted' && (isTestFile(c.path) || (lang?.anyFile && count(c.removed, lang.count) > 0))) {
      add('tests-removed', c.path, 'test file deleted');
      continue;
    }
    if (!lang || !testish) continue;
    const net = count(c.added, lang.count) - count(c.removed, lang.count);
    if (net < 0) add('tests-removed', c.path, `${-net} fewer test(s)`);
    if (c.added.some((l) => lang.weaken.test(l))) add('tests-skipped', c.path, 'a skipped, focused or disabled test was added');
  }

  return { ok: violations.length === 0 || humanApproved, humanApproved, violations };
}

/** Parse `git diff -U0` output into per-file added/removed lines. */
export function parseUnifiedDiff(diffText) {
  const files = new Map();
  let current = null;
  let inHeader = false;
  for (const line of diffText.split('\n')) {
    if (line.startsWith('diff --git ')) {
      current = null;
      inHeader = true;
      continue;
    }
    if (line.startsWith('@@')) {
      inHeader = false;
      continue;
    }
    if (inHeader && (line.startsWith('+++ ') || line.startsWith('--- '))) {
      const p = line.slice(4);
      if (p !== '/dev/null') {
        current = p.replace(/^[ab]\//, '');
        if (!files.has(current)) files.set(current, { added: [], removed: [] });
      }
      continue;
    }
    if (!current || inHeader) continue;
    if (line.startsWith('+')) files.get(current).added.push(line.slice(1));
    else if (line.startsWith('-')) files.get(current).removed.push(line.slice(1));
  }
  return files;
}

/** Collect the changes between `base` and `head` (merge-base diff) with git. */
export function collectChanges(base, head = 'HEAD', cwd = process.cwd()) {
  const range = `${base}...${head}`;
  const status = git(['diff', '--name-status', '-M', '--no-color', range], cwd);
  const diff = parseUnifiedDiff(git(['diff', '-U0', '-M', '--no-color', '--no-ext-diff', range], cwd));
  const changes = [];
  for (const line of status.split('\n')) {
    if (!line.trim()) continue;
    const [code, a, b] = line.split('\t');
    let change;
    if (code.startsWith('R')) change = { status: 'renamed', oldPath: a, path: b };
    else if (code === 'A') change = { status: 'added', path: a };
    else if (code === 'D') change = { status: 'deleted', path: a };
    else change = { status: 'modified', path: a };
    const lines = diff.get(change.path) ?? diff.get(change.oldPath) ?? { added: [], removed: [] };
    changes.push({ ...change, added: lines.added, removed: lines.removed });
  }
  return changes;
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function main() {
  const result = evaluatePolicy(collectChanges(arg('--base', 'origin/main'), arg('--head', 'HEAD')), {
    humanApproved: process.argv.includes('--human-approved'),
  });
  if (process.argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else if (result.violations.length === 0) console.log('Policy OK: no protected paths touched, tests not weakened.');
  else {
    console.log(result.ok ? 'Policy objections (lifted: owner approved this PR):' : 'Policy check FAILED:');
    for (const v of result.violations) console.log(`  [${v.rule}] ${v.file}: ${v.detail}`);
  }
  return result.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
