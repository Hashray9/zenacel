// Guarantee (T-02): every word in the content file comes from DESIGN.md
// (or, for what DESIGN.md does not spell out, the reference page), and the
// owner's copy decisions (D-0007) hold. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { site } from '../../src/content/site.ts';

const NOT_WORDS = new Set(['href', 'lang']);

/** Every string in the content file, with the path to it. */
function strings(value, path = 'site') {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !NOT_WORDS.has(key))
      .flatMap(([key, v]) => strings(v, `${path}.${key}`));
  }
  return [];
}

const squash = (s) => s.replace(/\s+/g, ' ').trim();
const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&copy;/g, '©')
    .replace(/&rarr;/g, '→')
    .replace(/&middot;/g, '·')
    .replace(/&times;/g, '×')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

// DESIGN.md without Markdown emphasis or code marks.
const design = squash(readFileSync('DESIGN.md', 'utf8').replace(/\*\*|\*|`/g, ''));
const reference = squash(decode(readFileSync('design/reference.html', 'utf8')));

test('every content string appears in DESIGN.md or the reference page', () => {
  const missing = strings(site)
    .filter(({ text }) => !design.includes(squash(text)) && !reference.includes(squash(text)))
    .map(({ path, text }) => `${path}: "${text}"`);
  assert.deepEqual(
    missing,
    [],
    `Words not in DESIGN.md (copy changes need the owner, D-0004):\n${missing.join('\n')}`,
  );
});

test('the hero statement is the one in DESIGN.md §7 (D-0007)', () => {
  const line = readFileSync('DESIGN.md', 'utf8').match(/^- Statement \(h1\): (.+)$/m);
  assert.ok(line, 'DESIGN.md §7 has a "- Statement (h1): …" line');
  assert.equal(site.hero.statement, line[1].trim());
  assert.ok(
    !/delivered in weeks/i.test(site.hero.statement),
    'D-0007: the hero drops "delivered in weeks"',
  );
});

test('no LinkedIn link until a company page exists (D-0007)', () => {
  const all = JSON.stringify(site);
  assert.ok(!/linkedin/i.test(all), 'D-0007: the footer shows no LinkedIn link');
});
