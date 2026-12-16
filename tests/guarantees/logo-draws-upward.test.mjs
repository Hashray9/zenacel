// Guarantee (owner's request, 2026-12-16): every line of the hero logo draws
// from bottom to top (DESIGN.md §6 "Sequence on page load").
// The edges are stored top point first (x1/y1 higher on screen than x2/y2),
// so the draw keyframe must start at a negative dash offset: that reveals each
// line from its second (lower) point toward its first (upper) one.
// Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { edges } from '../../src/lib/hero-mark.ts';

const hero = readFileSync('src/components/Hero.astro', 'utf8');
const theme = readFileSync('src/styles/theme.css', 'utf8');

test('every logo edge starts at its upper point and ends at its lower point', () => {
  for (const e of edges()) {
    // SVG y grows downward: the end point is lower on screen.
    assert.ok(
      e.y2 > e.y1,
      `edge (${e.x1}, ${e.y1}) → (${e.x2}, ${e.y2}) must end lower than it starts`,
    );
  }
});

test('the draw keyframe starts at a negative offset, so lines grow bottom to top', () => {
  const keyframe = hero.match(/@keyframes\s+mark-draw\s*\{([\s\S]*?)\}\s*\}/);
  assert.ok(keyframe, '@keyframes mark-draw found in Hero.astro');
  const from = keyframe[1].match(/from\s*\{([^}]*)/);
  assert.ok(from, 'mark-draw has a `from` step');
  assert.match(
    from[1],
    /stroke-dashoffset\s*:\s*calc\(\s*var\(--l\)\s*\*\s*var\(--draw-direction\)\s*\)/,
    'lines start hidden at their lower end: stroke-dashoffset: calc(var(--l) * var(--draw-direction))',
  );
  // A unitless calc (`calc(-1 * var(--l))`) is a plain number: browsers then
  // cannot blend it with the resting `0` and the line snaps on halfway
  // through instead of drawing. A negative length keeps it animating.
  const direction = theme.match(/--draw-direction\s*:\s*([^;]+);/);
  assert.ok(direction, 'the theme defines --draw-direction');
  assert.equal(direction[1].trim(), '-1px', '--draw-direction is a negative length: -1px');
});
