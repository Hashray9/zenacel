#!/usr/bin/env node
// Architecture rules from scripts/project.config.mjs ("rules"), checked on every
// `npm test`. Use them for the boundaries the project must keep, for example:
// a core layer that knows no business words, code that never reads the real
// clock or randomness outside one platform folder, no hard-coded colours in screens.
import { pathToFileURL } from 'node:url';
import config from './project.config.mjs';
import { listRepoFiles, readText, repoRoot } from './lib/repo.mjs';

/** Split text into lowercase word tokens, breaking snake_case and camelCase. */
export function tokens(text) {
  const out = [];
  for (const raw of text.split(/[^A-Za-z0-9]+/)) {
    if (!raw) continue;
    const spaced = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    for (const t of spaced.split(' ')) if (t) out.push(t.toLowerCase());
  }
  return out;
}

/**
 * @param {{path: string, content: string}[]} files
 * @param {{name: string, message: string, files: RegExp, except?: RegExp, forbid?: RegExp, words?: string[]}[]} rules
 */
export function findViolations(files, rules) {
  const violations = [];
  for (const rule of rules) {
    const words = new Set((rule.words ?? []).map((w) => w.toLowerCase()));
    for (const { path, content } of files) {
      if (!rule.files.test(path) || (rule.except && rule.except.test(path))) continue;
      content.split('\n').forEach((line, i) => {
        const hit = (rule.forbid && rule.forbid.test(line)) || (words.size > 0 && tokens(line).some((t) => words.has(t)));
        if (hit) violations.push({ file: path, line: i + 1, rule: rule.name, detail: rule.message });
      });
    }
  }
  return violations;
}

function main() {
  const rules = config.rules ?? [];
  if (rules.length === 0) {
    console.log('Project rules: none set (project.config.mjs "rules").');
    return 0;
  }
  const root = repoRoot();
  const files = listRepoFiles(root)
    .filter((f) => rules.some((r) => r.files.test(f)))
    .map((f) => ({ path: f, content: readText(root, f) }))
    .filter((f) => f.content !== null);
  const violations = findViolations(files, rules);
  if (violations.length === 0) {
    console.log(`Project rules OK (${rules.length} rules, ${files.length} files checked).`);
    return 0;
  }
  console.error('Project rules check FAILED:');
  for (const v of violations) console.error(`  ${v.file}:${v.line}  [${v.rule}] ${v.detail}`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
