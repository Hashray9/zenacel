// Guarantee (T-02): every text a visitor or a screen reader meets on a built
// page is a string from src/content/site.ts (CLAUDE.md rule 2): nothing is
// typed into a component. Runs on the build output (dist/client), so
// `npm run build` must run first (npm test does). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';

const OUT = 'dist/client';
const NOT_WORDS = new Set(['href', 'lang']);
/** Attributes whose values are read out or shown. */
const SPOKEN_ATTRS = new Set(['aria-label', 'aria-description', 'alt', 'title', 'placeholder']);
/** Elements whose text is not shown. */
const SILENT = new Set(['script', 'style', 'template']);

const squash = (s) => s.replace(/\s+/g, ' ').trim();

function strings(value) {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !NOT_WORDS.has(key))
      .flatMap(([, v]) => strings(v));
  }
  return [];
}
const allowed = new Set(strings(site).map(squash));

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

/** Texts on one page: text nodes, spoken attributes, button values, meta description. */
function texts(node, out = []) {
  if (node.nodeName === '#text') {
    const text = squash(node.value);
    if (text) out.push({ where: `text in <${node.parentNode?.nodeName}>`, text });
    return out;
  }
  if (SILENT.has(node.nodeName)) return out;
  for (const attr of node.attrs ?? []) {
    const isButtonValue =
      attr.name === 'value' &&
      node.nodeName === 'input' &&
      /^(submit|button|reset)$/i.test(node.attrs.find((a) => a.name === 'type')?.value ?? '');
    const isMetaText =
      node.nodeName === 'meta' &&
      attr.name === 'content' &&
      node.attrs.some(
        (a) => (a.name === 'name' || a.name === 'property') && /(description|title)$/.test(a.value),
      );
    if (SPOKEN_ATTRS.has(attr.name) || isButtonValue || isMetaText) {
      const text = squash(attr.value);
      if (text) out.push({ where: `${attr.name} on <${node.nodeName}>`, text });
    }
  }
  const children = node.nodeName === 'template' ? [] : (node.childNodes ?? []);
  for (const child of children) texts(child, out);
  return out;
}

test('the site has been built (npm run build)', () => {
  assert.ok(existsSync(OUT), `${OUT} is missing: run npm run build first`);
  assert.ok(htmlFiles(OUT).length > 0, `no .html files in ${OUT}`);
});

test('every text on every built page comes from the content file', () => {
  const stray = [];
  for (const file of existsSync(OUT) ? htmlFiles(OUT) : []) {
    const doc = parse(readFileSync(file, 'utf8'));
    for (const { where, text } of texts(doc)) {
      if (!allowed.has(text)) stray.push(`${relative(OUT, file)}: ${where}: "${text}"`);
    }
  }
  assert.deepEqual(
    stray,
    [],
    `Text not in src/content/site.ts (put each string there and render it from there):\n${stray.join('\n')}`,
  );
});

test('the home page shows the hero statement', () => {
  const file = join(OUT, 'index.html');
  assert.ok(existsSync(file), 'dist/client/index.html is missing');
  const found = texts(parse(readFileSync(file, 'utf8'))).some(
    (t) => t.text === squash(site.hero.statement),
  );
  assert.ok(found, 'the hero statement is on the home page');
});
