#!/usr/bin/env node
// Data safety: real personal data and secrets never enter the repo.
// Fails on emails, phone numbers, API keys / tokens / private keys (and any
// country presets switched on in project.config.mjs) that are not on the
// fake-value allow-list, and on images/PDFs outside the allowed folders
// (photos of real documents carry names and numbers).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import config from './project.config.mjs';
import { listRepoFiles, readText, repoRoot } from './lib/repo.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const PRESETS = {
  email: [{ kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g }],
  phone: [{ kind: 'phone number', re: /(?<![\w.+])\+\d{1,3}[\s-]?\(?\d{2,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}(?![\w])/g }],
  secrets: [
    { kind: 'private key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
    { kind: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
    { kind: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{22,}/g },
    { kind: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/g },
    { kind: 'Stripe live key', re: /\b[rs]k_live_[A-Za-z0-9]{16,}/g },
    { kind: 'Anthropic key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}/g },
    { kind: 'OpenAI-style key', re: /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{32,}/g },
    { kind: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  ],
  'india-mobile': [{ kind: 'mobile number', re: /(?<![\w.])(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\w])/g }],
  'india-ids': [
    { kind: 'GSTIN', re: /\b[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g },
    { kind: 'PAN', re: /\b[A-Z]{3}[ABCFGHJLPT][A-Z][0-9]{4}[A-Z]\b/g },
  ],
};

export const MEDIA_EXT = /\.(jpe?g|png|heic|heif|webp|gif|bmp|tiff?|pdf)$/i;

export function loadAllowlist() {
  return JSON.parse(readFileSync(path.join(HERE, 'safety-allowlist.json'), 'utf8'));
}

export function patternsFor(presets = config.safety?.presets ?? ['email', 'phone', 'secrets']) {
  return presets.flatMap((p) => {
    if (!PRESETS[p]) throw new Error(`unknown safety preset "${p}" (use: ${Object.keys(PRESETS).join(', ')})`);
    return PRESETS[p];
  });
}

const digits = (s) => s.replace(/[\s\-()+]/g, '');

/**
 * @param {{path: string, content: string|null}[]} files content null = binary/unreadable
 * @param {{values: string[], emailDomains: string[], imageFolders: string[], skipFiles: string[]}} allow
 */
export function findPii(files, allow, patterns = patternsFor()) {
  const allowedValues = new Set(allow.values);
  const allowedDigits = new Set(allow.values.map(digits));
  const allowedDomains = allow.emailDomains.map((d) => d.toLowerCase());
  const findings = [];
  for (const { path: file, content } of files) {
    if (allow.skipFiles.includes(path.posix.basename(file))) continue;
    if (MEDIA_EXT.test(file)) {
      if (!allow.imageFolders.some((dir) => file.startsWith(dir))) {
        findings.push({ file, line: 0, kind: 'image/PDF', value: file, detail: `images and PDFs may only live in: ${allow.imageFolders.join(', ')}` });
      }
      continue;
    }
    if (content === null) continue;
    content.split('\n').forEach((line, i) => {
      for (const { kind, re } of patterns) {
        re.lastIndex = 0;
        for (const m of line.matchAll(re)) {
          const value = m[0];
          if (allowedValues.has(value)) continue;
          if (/phone|mobile/.test(kind) && allowedDigits.has(digits(value))) continue;
          if (kind === 'email') {
            const domain = value.split('@')[1].toLowerCase();
            if (allowedDomains.some((d) => domain === d || domain.endsWith(`.${d}`))) continue;
          }
          findings.push({ file, line: i + 1, kind, value });
        }
      }
    });
  }
  return findings;
}

const mask = (v) => (v.length <= 4 ? '****' : `${v.slice(0, 2)}${'*'.repeat(Math.min(v.length - 4, 20))}${v.slice(-2)}`);

function main() {
  const root = repoRoot();
  const files = listRepoFiles(root).map((f) => ({ path: f, content: MEDIA_EXT.test(f) ? null : readText(root, f) }));
  const findings = findPii(files, loadAllowlist());
  if (findings.length === 0) {
    console.log(`Data safety OK (${files.length} files checked).`);
    return 0;
  }
  console.error('Data safety check FAILED (possible real data or a secret):');
  for (const f of findings) console.error(`  ${f.file}${f.line ? `:${f.line}` : ''}  ${f.kind}: ${f.kind === 'image/PDF' ? f.detail : mask(f.value)}`);
  console.error('Use fake sample values (scripts/safety-allowlist.json lists the allowed ones). Secrets belong in the host\'s secret store, never in the repo.');
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
