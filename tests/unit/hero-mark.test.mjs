// The hero's logo drawing data (DESIGN.md §6): points, lines, seeded stars.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EDGES,
  STAR_COUNT,
  VERTICES,
  VIEW_BOX,
  edges,
  seededRandom,
  stars,
  viewBoxAttribute,
} from '../../src/lib/hero-mark.ts';

test('the viewBox is the one DESIGN.md gives', () => {
  assert.equal(viewBoxAttribute, '-70 -70 584 614');
});

test('the eight vertices are where DESIGN.md puts them, in that order', () => {
  assert.deepEqual(Object.values(VERTICES), [
    [222, 2],
    [2, 472],
    [442, 472],
    [222, 40],
    [36, 440],
    [408, 440],
    [150, 196],
    [294, 196],
  ]);
});

test('the six edges are drawn in DESIGN.md order', () => {
  assert.deepEqual(EDGES, [
    ['apex', 'baseLeft'],
    ['apex', 'baseRight'],
    ['innerApex', 'innerLeft'],
    ['innerApex', 'innerRight'],
    ['crossLeft', 'baseRight'],
    ['crossRight', 'baseLeft'],
  ]);
});

test('each edge dash is at least as long as its line, so it draws fully', () => {
  for (const e of edges()) {
    const real = Math.hypot(e.x2 - e.x1, e.y2 - e.y1);
    assert.ok(e.length >= real && e.length < real + 1, `${e.length} vs ${real}`);
  }
});

test('the random generator is repeatable and stays between 0 and 1', () => {
  const a = seededRandom(11);
  const b = seededRandom(11);
  for (let i = 0; i < 500; i++) {
    const value = a();
    assert.equal(value, b());
    assert.ok(value > 0 && value < 1);
  }
  assert.notEqual(seededRandom(12)(), seededRandom(11)());
});

test('a zero or negative seed still gives numbers', () => {
  assert.ok(seededRandom(0)() > 0);
  assert.ok(seededRandom(-5)() > 0);
});

test('the stars follow DESIGN.md: about 80, sizes, opacities, inside the viewBox', () => {
  const list = stars();
  assert.equal(list.length, STAR_COUNT);
  assert.equal(STAR_COUNT, 80);
  for (const s of list) {
    assert.ok(s.r >= 0.4 && s.r <= 1.5, `radius ${s.r}`);
    assert.ok(s.opacity >= 0.12 && s.opacity <= 0.52, `opacity ${s.opacity}`);
    assert.ok(s.x >= VIEW_BOX.x && s.x <= VIEW_BOX.x + VIEW_BOX.width, `x ${s.x}`);
    assert.ok(s.y >= VIEW_BOX.y && s.y <= VIEW_BOX.y + VIEW_BOX.height, `y ${s.y}`);
    assert.ok(s.delay >= 0 && s.delay <= 1, `delay ${s.delay}`);
  }
  const twinkling = list.filter((s) => s.twinkle).length;
  assert.ok(twinkling > 25 && twinkling < 55, `about half twinkle (got ${twinkling})`);
});

test('the same seed gives the same stars; another seed moves them', () => {
  assert.deepEqual(stars(11), stars(11));
  assert.notDeepEqual(stars(11), stars(12));
});

test('the first star matches the reference page (seed 11)', () => {
  // Reference: rnd()<.5, then cx, cy, r, opacity, delay from the same sequence.
  const rand = seededRandom(11);
  const twinkle = rand() < 0.5;
  const x = Number((rand() * 584 - 70).toFixed(1));
  const y = Number((rand() * 614 - 70).toFixed(1));
  assert.deepEqual(
    { twinkle, x, y },
    { twinkle: stars()[0].twinkle, x: stars()[0].x, y: stars()[0].y },
  );
});
