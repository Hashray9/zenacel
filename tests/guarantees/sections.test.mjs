// Guarantee (T-05): the home page's ruled rows as DESIGN.md §2, §6, §7 and
// §10 describe them: sections in order, one h2 each, h3 for items, headings
// never skip a level, every item from the content file in its order, and no
// Work section until real projects exist.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';

const page = 'dist/client/index.html';
const html = existsSync(page) ? readFileSync(page, 'utf8') : '';
const doc = parse(html);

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
const byId = (id) => all(doc, (n) => attr(n, 'id') === id)[0];
const tag = (root, name) => all(root, (n) => n.nodeName === name);

const SECTIONS = [
  ['what', site.what.label],
  ['services', site.services.label],
  ['why', site.why.label],
  ['process', site.process.label],
];

test('the home page is built', () => {
  assert.ok(html, `${page} missing: run npm run build first`);
});

test('What, Services, Why and Process follow the hero, in that order', () => {
  const ids = all(doc, (n) => n.nodeName === 'section' && attr(n, 'id')).map((n) => attr(n, 'id'));
  const order = SECTIONS.map(([id]) => ids.indexOf(id));
  for (const [i, [id]] of SECTIONS.entries()) assert.ok(order[i] >= 0, `section #${id} missing`);
  assert.deepEqual(
    [...order].sort((a, b) => a - b),
    order,
    `sections out of order: ${ids.join(', ')}`,
  );
  assert.ok(ids.indexOf('top') < order[0], 'the hero comes first');
});

test('each section has one h2, its label, and is named by it (§10)', () => {
  for (const [id, label] of SECTIONS) {
    const section = byId(id);
    const h2s = tag(section, 'h2');
    assert.equal(h2s.length, 1, `#${id} has one h2`);
    assert.equal(text(h2s[0]), label);
    assert.equal(attr(section, 'aria-labelledby'), attr(h2s[0], 'id'), `#${id} is named by its h2`);
  }
});

test('headings never skip a level and there is one h1', () => {
  const levels = all(doc, (n) => /^h[1-6]$/.test(n.nodeName)).map((n) => Number(n.nodeName[1]));
  assert.equal(levels.filter((l) => l === 1).length, 1, 'one h1');
  assert.equal(levels[0], 1, 'the h1 comes first');
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} followed by h${levels[i]}`);
  }
});

test('What: the lead and its grey second sentence (§7)', () => {
  const p = tag(byId('what'), 'p');
  assert.equal(p.length, 1);
  assert.equal(text(p[0]), `${site.what.lead} ${site.what.sub}`);
});

test('Services: four rows, each number, name (h3) and sentence, in order (§6, §7)', () => {
  const rows = tag(byId('services'), 'li');
  assert.equal(rows.length, 4);
  rows.forEach((row, i) => {
    const item = site.services.items[i];
    assert.equal(text(tag(row, 'h3')[0]), item.name);
    assert.equal(text(tag(row, 'p')[0]), item.text);
    assert.ok(text(row).startsWith(item.number), `row ${i + 1} starts with ${item.number}`);
  });
});

test('Why: three principles, each word (h3) and one panel sentence, in order (§6, §7)', () => {
  const rows = tag(byId('why'), 'li');
  assert.equal(rows.length, 3);
  rows.forEach((row, i) => {
    const item = site.why.items[i];
    assert.equal(text(tag(row, 'h3')[0]), item.word);
    assert.equal(text(tag(row, 'p')[0]), item.text);
  });
});

test('Process: four steps, each number, title (h3) and sentence, in order (§6, §7)', () => {
  const steps = tag(byId('process'), 'li');
  assert.equal(steps.length, 4);
  steps.forEach((step, i) => {
    const item = site.process.items[i];
    assert.equal(text(tag(step, 'h3')[0]), item.title);
    assert.equal(text(tag(step, 'p')[0]), item.text);
    assert.ok(text(step).startsWith(item.number));
  });
});

test('lists keep their list role in Safari (role="list" on unstyled lists)', () => {
  for (const id of ['services', 'why', 'process']) {
    for (const list of all(byId(id), (n) => n.nodeName === 'ol' || n.nodeName === 'ul')) {
      assert.equal(attr(list, 'role'), 'list', `#${id} list`);
    }
  }
});

test('the Work section stays hidden until real projects exist (§6, §9)', () => {
  assert.equal(byId('work'), undefined);
});

test('the header links to Services and Process land on those sections', () => {
  for (const id of ['services', 'process']) {
    const link = all(doc, (n) => n.nodeName === 'a' && attr(n, 'href') === `#${id}`);
    assert.ok(link.length > 0, `a link to #${id}`);
    assert.ok(byId(id), `#${id} exists`);
  }
});
