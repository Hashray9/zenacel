// Guarantee (T-04): the hero as DESIGN.md §6 and §10 describe it, on the
// built home page. The logo drawing has the design's points and lines, works
// without JavaScript, and nothing animates for visitors who ask for reduced
// motion. The dot grid reads every value from the theme.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';
import { GRID_VARIABLES } from '../../src/lib/dot-grid.ts';

const OUT = 'dist/client';
const page = join(OUT, 'index.html');
const html = existsSync(page) ? readFileSync(page, 'utf8') : '';

function files(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, keep);
    return keep.test(entry.name) ? [path] : [];
  });
}

const css = [
  ...files(OUT, /\.css$/).map((f) => readFileSync(f, 'utf8')),
  ...[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
].join('\n');

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes ?? []) walk(child, visit);
  if (node.content) walk(node.content, visit);
}
function all(root, keep) {
  const out = [];
  walk(root, (n) => keep(n) && out.push(n));
  return out;
}
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const text = (node) => {
  let s = '';
  walk(node, (n) => {
    if (n.nodeName === '#text') s += n.value;
  });
  return s.replace(/\s+/g, ' ').trim();
};
const classes = (node) => (attr(node, 'class') ?? '').split(/\s+/);

const doc = parse(html);
const hero = all(doc, (n) => attr(n, 'data-hero') !== undefined)[0];

test('the home page is built and has the hero', () => {
  assert.ok(html, `${page} missing: run npm run build first`);
  assert.ok(hero, 'no element with data-hero on the home page');
});

test('the hero holds the intro, the only h1 and "Start a project" (DESIGN.md §7)', () => {
  const h1s = all(doc, (n) => n.nodeName === 'h1');
  assert.equal(h1s.length, 1, 'exactly one h1 on the page');
  assert.equal(text(h1s[0]), site.hero.statement);
  assert.ok(all(hero, (n) => n === h1s[0]).length === 1, 'the h1 is inside the hero');
  const intro = all(hero, (n) => n.nodeName === 'p').map(text);
  assert.ok(intro.includes(site.hero.intro), 'intro line in the hero');
  const start = all(hero, (n) => n.nodeName === 'a' && attr(n, 'href') === site.hero.link.href);
  assert.equal(start.length, 1, '"Start a project" links to the contact section');
  assert.ok(text(start[0]).startsWith(site.hero.link.label));
});

test('the logo drawing has the design points, lines and stars (DESIGN.md §6)', () => {
  const svg = all(hero, (n) => attr(n, 'data-logo-drawing') !== undefined)[0];
  assert.ok(svg, 'logo drawing present');
  assert.equal(attr(svg, 'viewBox'), '-70 -70 584 614');
  assert.equal(attr(svg, 'role'), 'img');
  assert.equal(attr(svg, 'aria-label'), site.a11y.logoDrawing);

  const vertices = all(svg, (n) => classes(n).includes('mark-vertex')).map((n) => [
    Number(attr(n, 'cx')),
    Number(attr(n, 'cy')),
    Number(attr(n, 'r')),
  ]);
  assert.deepEqual(vertices, [
    [222, 2, 4.5],
    [2, 472, 4.5],
    [442, 472, 4.5],
    [222, 40, 4.5],
    [36, 440, 4.5],
    [408, 440, 4.5],
    [150, 196, 4.5],
    [294, 196, 4.5],
  ]);

  const lines = all(svg, (n) => n.nodeName === 'line').map((n) =>
    ['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(n, k))),
  );
  assert.deepEqual(lines, [
    [222, 2, 2, 472], // apex → base-left
    [222, 2, 442, 472], // apex → base-right
    [222, 40, 36, 440], // inner apex → inner-left
    [222, 40, 408, 440], // inner apex → inner-right
    [150, 196, 442, 472], // cross-left → base-right
    [294, 196, 2, 472], // cross-right → base-left
  ]);

  const stars = all(svg, (n) => classes(n).includes('mark-star'));
  assert.ok(stars.length >= 60 && stars.length <= 100, `about 80 stars (got ${stars.length})`);
  const twinkling = stars.filter((n) => classes(n).includes('mark-twinkle')).length;
  assert.ok(twinkling > 0 && twinkling < stars.length, 'some, not all, stars twinkle');
});

/** The CSS with every `@media (prefers-reduced-motion: no-preference) {…}` block removed. */
function outsideMotionBlocks(source) {
  let out = '';
  let i = 0;
  const open = /@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)\s*\{/g;
  for (let m = open.exec(source); m; m = open.exec(source)) {
    out += source.slice(i, m.index);
    let depth = 1;
    let j = m.index + m[0].length;
    while (j < source.length && depth > 0) {
      if (source[j] === '{') depth++;
      else if (source[j] === '}') depth--;
      j++;
    }
    i = j;
    open.lastIndex = j;
  }
  return out + source.slice(i);
}

test('animations run only when the visitor has not asked for reduced motion (§10)', () => {
  assert.ok(css, 'built CSS found');
  const rest = outsideMotionBlocks(css);
  const running = [...rest.matchAll(/(?<![\w-])animation(-name)?\s*:\s*([^;}]+)/g)]
    .map((m) => m[0])
    .filter((d) => !/:\s*none\s*$/.test(d));
  assert.deepEqual(
    running,
    [],
    `Put animations inside @media (prefers-reduced-motion: no-preference):\n${running.join('\n')}`,
  );
});

test('at rest (no JavaScript, reduced motion) the logo is fully drawn', () => {
  const rest = outsideMotionBlocks(css);
  const lineRule = [...rest.matchAll(/\.mark-line[^{,]*\{([^}]*)\}/g)].map((m) => m[1]).join(';');
  assert.match(lineRule, /stroke-dashoffset\s*:\s*0(?![.\d])/, 'lines rest fully drawn');
  const vertexRules = [...rest.matchAll(/\.mark-vertex[^{]*\{([^}]*)\}/g)].map((m) => m[1]);
  for (const rule of vertexRules) {
    assert.doesNotMatch(rule, /opacity\s*:\s*0(?![.\d])/, 'vertices are not hidden at rest');
  }
});

test('the dot grid canvas is decoration only and the theme defines every value it reads', () => {
  const canvas = all(hero, (n) => n.nodeName === 'canvas');
  assert.equal(canvas.length, 1, 'one canvas, inside the hero only');
  assert.equal(attr(canvas[0], 'aria-hidden'), 'true');
  assert.equal(all(doc, (n) => n.nodeName === 'canvas').length, 1, 'no canvas elsewhere');
  for (const variable of Object.values(GRID_VARIABLES)) {
    assert.match(
      css,
      new RegExp(`${variable}:[^;}]+`),
      `${variable} must be in src/styles/theme.css`,
    );
  }
});

test('library code takes randomness and time as inputs (CLAUDE.md rule 8)', () => {
  for (const file of files('src/lib', /\.ts$/)) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /Math\.random\(|Date\.now\(|new Date\(\)/, file);
  }
});
