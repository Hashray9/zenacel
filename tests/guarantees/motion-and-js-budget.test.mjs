// Guarantee (T-03): CLAUDE.md rule 3 on the built site. Only transform,
// opacity and stroke-dashoffset may animate (transitions and keyframes), and
// the site ships under 50 KB of JavaScript in total.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist/client';
const ALLOWED = new Set(['transform', 'opacity', 'stroke-dashoffset', 'none']);
const JS_BUDGET = 50 * 1024;

function files(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, keep);
    return keep.test(entry.name) ? [path] : [];
  });
}

const html = files(OUT, /\.html$/).map((f) => readFileSync(f, 'utf8'));
const css = [
  ...files(OUT, /\.css$/).map((f) => readFileSync(f, 'utf8')),
  ...html.flatMap((page) =>
    [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
  ),
];

test('there is built CSS to check', () => {
  assert.ok(css.length > 0, `no CSS in ${OUT}: run npm run build first`);
});

test('transitions only animate transform, opacity or stroke-dashoffset', () => {
  const bad = [];
  for (const sheet of css) {
    for (const m of sheet.matchAll(/(?<![\w-])transition(-property)?\s*:\s*([^;}]+)/g)) {
      const value = m[2].trim();
      if (/^var\(/.test(value)) continue; // a theme default, checked through its use
      // `transition: a 1s, b 2s` → the first word of each part is the property
      const props = m[1]
        ? value.split(',').map((p) => p.trim())
        : value.split(',').map((p) => p.trim().split(/\s+/)[0]);
      for (const p of props) if (!ALLOWED.has(p)) bad.push(`${m[0]}  (animates "${p}")`);
    }
  }
  assert.deepEqual(
    bad,
    [],
    `Only transform, opacity, stroke-dashoffset may animate:\n${bad.join('\n')}`,
  );
});

test('keyframes only change transform, opacity or stroke-dashoffset', () => {
  const bad = [];
  for (const sheet of css) {
    for (const m of sheet.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)) {
      for (const d of m[2].matchAll(/([a-z-]+)\s*:/g)) {
        if (!ALLOWED.has(d[1])) bad.push(`@keyframes ${m[1]}: ${d[1]}`);
      }
    }
  }
  assert.deepEqual(
    bad,
    [],
    `Only transform, opacity, stroke-dashoffset may animate:\n${bad.join('\n')}`,
  );
});

test('the site ships under 50 KB of JavaScript', () => {
  const fileBytes = files(OUT, /\.(js|mjs)$/).reduce((sum, f) => sum + statSync(f).size, 0);
  const inlineBytes = html
    .flatMap((page) => [...page.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)])
    .reduce((sum, m) => sum + Buffer.byteLength(m[1]), 0);
  const total = fileBytes + inlineBytes;
  assert.ok(total < JS_BUDGET, `${total} bytes of JavaScript (budget ${JS_BUDGET})`);
});
