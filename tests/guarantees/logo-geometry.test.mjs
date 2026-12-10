// Guarantee (T-03): the logo the site draws is the logo in
// design/assets/zenacel-logo.svg. The header and footer use two pieces of it
// (src/assets/logo/mark.svg, wordmark.svg); their shapes must stay identical
// to the design file, and they take their colour from the theme
// (currentColor), never a fixed colour. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const design = readFileSync('design/assets/zenacel-logo.svg', 'utf8');
const mark = readFileSync('src/assets/logo/mark.svg', 'utf8');
const wordmark = readFileSync('src/assets/logo/wordmark.svg', 'utf8');

const paths = (svg) => [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);

test('the mark has the same lines as the design file', () => {
  const designMark = design.match(/<g transform="translate\(328,10\)"[\s\S]*?<\/g>/);
  assert.ok(designMark, 'the design file has the mark group');
  assert.deepEqual(paths(mark), paths(designMark[0]));
});

test('the wordmark has the same shape as the design file', () => {
  const designWordmark = design.match(/<path transform="translate\(23,520\)"[^>]*\sd="([^"]+)"/);
  assert.ok(designWordmark, 'the design file has the wordmark path');
  assert.deepEqual(paths(wordmark), [designWordmark[1]]);
});

test('the logo pieces use the theme colour, not a fixed one', () => {
  for (const [name, svg] of [
    ['mark.svg', mark],
    ['wordmark.svg', wordmark],
  ]) {
    assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(/i.test(svg), `${name} has no fixed colour`);
    assert.ok(svg.includes('currentColor'), `${name} uses currentColor`);
  }
});
