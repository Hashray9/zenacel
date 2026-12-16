// Guarantee (owner's request, 2026-12-16): the hero background's travelling
// lines ("shooting stars") only move left to right along grid rows, never
// down a column, and there are six of them (DESIGN.md §6 "Hero background").
// Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, readGridTheme, spawnSignal } from '../../src/lib/dot-grid.ts';
import { seededRandom } from '../../src/lib/hero-mark.ts';

const themeCss = readFileSync('src/styles/theme.css', 'utf8');
const drawing = readFileSync('src/scripts/dot-grid.ts', 'utf8');

function themeValue(name) {
  const match = themeCss.match(new RegExp(`${name}\\s*:\\s*([^;]+);`));
  return match ? match[1].trim() : '';
}
const theme = readGridTheme((name) => (name === '--color-ink' ? '#f2f2f2' : themeValue(name)));

test('six lines are on screen at once', () => {
  assert.ok(theme, 'the theme has every --grid-* value');
  assert.equal(theme.lines, 6);
});

test('every new line sits on a row and starts at the left edge', () => {
  for (const seed of [1, 7, 11, 42, 2026]) {
    const rand = seededRandom(seed);
    for (let i = 0; i < 200; i++) {
      const s = spawnSignal(rand, 1280, 740, theme);
      assert.equal(s.horizontal, true, 'no line travels down a column');
      assert.equal(s.head, 0, 'starts at the left edge');
      assert.ok(s.speed > 0, 'moves forward');
      assert.ok(s.offset > 0 && s.offset < 740, `on a row inside the hero (${s.offset})`);
    }
  }
});

test('a line moves right and leaves on the right edge', () => {
  const s = spawnSignal(seededRandom(5), 1280, 740, theme);
  const before = s.head;
  assert.equal(advance(s, 1, 1280, 740), false);
  assert.ok(s.head > before, 'the bright end moves right');
  s.head = 1280 + s.length + 1;
  assert.equal(advance(s, 0, 1280, 740), true, 'respawns once its tail passes the right edge');
});

test('the faint tail is drawn left of the bright head', () => {
  // dot-grid.ts draws a row line from (head - length) to head, fading in.
  assert.match(drawing, /const tail = s\.head - s\.length;/);
  assert.match(drawing, /\? \[tail, across, s\.head, across\]/);
  assert.match(drawing, /addColorStop\(0, lineTail\)[\s\S]*addColorStop\(1, lineHead\)/);
});
