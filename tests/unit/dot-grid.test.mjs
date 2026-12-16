// The hero background's logic (DESIGN.md §6 "Hero background"), with a
// seeded random generator: no real clock or randomness (CLAUDE.md rule 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advance,
  framesBetween,
  gridPositions,
  readGridTheme,
  spawnSignal,
  withAlpha,
} from '../../src/lib/dot-grid.ts';
import { seededRandom } from '../../src/lib/hero-mark.ts';

const THEME_VALUES = {
  '--color-ink': ' #f2f2f2',
  '--grid-step': '32',
  '--grid-dot': '1.2',
  '--grid-dot-alpha': '0.14',
  '--grid-line-alpha': '0.32',
  '--grid-line-min': '60',
  '--grid-line-max': '180',
  '--grid-speed-min': '0.5',
  '--grid-speed-max': '1.5',
  '--grid-lines': '4',
};
const read = (values) => (name) => values[name] ?? '';
const theme = readGridTheme(read(THEME_VALUES));

test('the theme is read into numbers', () => {
  assert.deepEqual(theme, {
    ink: '#f2f2f2',
    step: 32,
    dot: 1.2,
    dotAlpha: 0.14,
    lineAlpha: 0.32,
    lineMin: 60,
    lineMax: 180,
    speedMin: 0.5,
    speedMax: 1.5,
    lines: 4,
  });
});

test('a missing or broken theme value means no grid', () => {
  assert.equal(readGridTheme(read({ ...THEME_VALUES, '--grid-step': '' })), null);
  assert.equal(readGridTheme(read({ ...THEME_VALUES, '--grid-step': '0' })), null);
  assert.equal(readGridTheme(read({ ...THEME_VALUES, '--grid-dot': 'big' })), null);
  assert.equal(readGridTheme(read({ ...THEME_VALUES, '--color-ink': '' })), null);
  assert.equal(readGridTheme(read({ ...THEME_VALUES, '--grid-line-max': '10' })), null);
});

test('the ink gets an opacity as 8-digit hex', () => {
  assert.equal(withAlpha('#f2f2f2', 0.32), '#f2f2f252');
  assert.equal(withAlpha('#F2F2F2', 0), '#f2f2f200');
  assert.equal(withAlpha('#fff', 1), '#ffffffff');
  assert.equal(withAlpha('#fff', 2), '#ffffffff');
  assert.equal(withAlpha('oklch(0.96 0 0)', 0.5), null);
});

test('grid positions start one step in and stay inside', () => {
  assert.deepEqual(gridPositions(100, 32), [32, 64, 96]);
  assert.deepEqual(gridPositions(96, 32), [32, 64]);
  assert.deepEqual(gridPositions(20, 32), []);
});

test('new lines sit on a grid row, with DESIGN.md lengths and speeds', () => {
  const rand = seededRandom(7);
  let horizontal = 0;
  for (let i = 0; i < 400; i++) {
    const s = spawnSignal(rand, 1280, 640, theme);
    if (s.horizontal) horizontal++;
    const size = s.horizontal ? 640 : 1280;
    assert.equal(s.offset % 32, 0);
    assert.ok(s.offset >= 32 && s.offset < size, `offset ${s.offset}`);
    assert.ok(s.length >= 60 && s.length <= 180, `length ${s.length}`);
    assert.ok(s.speed >= 0.5 && s.speed <= 1.5, `speed ${s.speed}`);
    assert.equal(s.head, 0);
  }
  // Owner, 2026-12-16: lines only travel left to right, never down a column.
  assert.equal(horizontal, 400, `every line on a row (${horizontal} of 400)`);
});

test('a canvas smaller than one grid step still gives a line, not a crash', () => {
  const s = spawnSignal(seededRandom(3), 10, 10, theme);
  assert.equal(s.offset, 32);
});

test('a line moves by its speed and respawns once its tail has left', () => {
  const s = { horizontal: true, offset: 32, head: 0, speed: 1, length: 100 };
  assert.equal(advance(s, 1, 300, 200), false);
  assert.equal(s.head, 1);
  s.head = 399;
  assert.equal(advance(s, 1, 300, 200), false); // tail exactly at the edge
  assert.equal(advance(s, 1, 300, 200), true);
  const v = { horizontal: false, offset: 32, head: 0, speed: 1, length: 100 };
  v.head = 301;
  assert.equal(advance(v, 0, 300, 200), true); // vertical lines use the height
});

test('speed follows time, not the screen refresh rate, and never jumps', () => {
  assert.equal(framesBetween(null, 5000), 1);
  assert.ok(Math.abs(framesBetween(0, 1000 / 60) - 1) < 1e-9);
  assert.ok(Math.abs(framesBetween(0, 1000 / 120) - 0.5) < 1e-9);
  assert.equal(framesBetween(0, 10_000), 3);
  assert.equal(framesBetween(100, 50), 0);
});
