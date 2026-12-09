// Guarantee (T-02): sharp corners everywhere (DESIGN.md §2). No `rounded-*`
// class in the source, every radius token in the theme is 0, and every
// border-radius in the built CSS is 0. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = /\.(astro|html|ts|js|mjs|css)$/;

function files(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, keep);
    return keep.test(entry.name) ? [path] : [];
  });
}

const ZERO = /^(0|0px|0rem|var\(--radius-none\))$/;

test('no rounded-* class in src/ (only rounded-none and its side variants)', () => {
  const found = [];
  for (const file of files('src', SOURCE)) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        // rounded-lg, md:rounded-t-xl, rounded-[4px], rounded-full…
        for (const m of line.matchAll(/(?<![\w-])rounded-[\w[\]/.%()-]+/g)) {
          if (!/(^|-)none$/.test(m[0])) found.push(`${file}:${i + 1}  ${m[0]}`);
        }
        // a bare `rounded` inside a class attribute or class list
        for (const m of line.matchAll(/class(?::list|Name)?=\{?["'`[]([^"'`\]]*)/g)) {
          if (/(^|\s|:)rounded(\s|$)/.test(m[1])) found.push(`${file}:${i + 1}  rounded`);
        }
      });
  }
  assert.deepEqual(
    found,
    [],
    `Rounded corners are not allowed (DESIGN.md §2):\n${found.join('\n')}`,
  );
});

test('every radius token in the theme is 0', () => {
  const theme = readFileSync('src/styles/theme.css', 'utf8');
  const tokens = [...theme.matchAll(/(--radius-[\w-]+)\s*:\s*([^;]+);/g)];
  assert.ok(tokens.length > 0, 'the theme defines --radius-none');
  const bad = tokens
    .filter(([, , value]) => !ZERO.test(value.trim()))
    .map(([, n, v]) => `${n}: ${v}`);
  assert.deepEqual(bad, [], `Radius tokens must be 0:\n${bad.join('\n')}`);
});

test('every border-radius in the built CSS is 0', () => {
  const css = [
    ...files('dist/client', /\.css$/).map((f) => readFileSync(f, 'utf8')),
    // <style> blocks inlined into pages
    ...files('dist/client', /\.html$/).flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
    ),
  ];
  assert.ok(css.length > 0, 'no built CSS found: run npm run build first');
  const bad = [];
  for (const sheet of css) {
    for (const m of sheet.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;}]+)/g)) {
      const value = m[1].replace(/!important/, '').trim();
      if (!ZERO.test(value)) bad.push(m[0]);
    }
  }
  assert.deepEqual(bad, [], `Non-zero radius in the built CSS:\n${bad.join('\n')}`);
});
