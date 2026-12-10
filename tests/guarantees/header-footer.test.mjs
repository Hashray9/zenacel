// Guarantee (T-03): every built page has the header and footer of DESIGN.md
// §5–§6, with the nav from the content file, a Privacy link, no LinkedIn
// (D-0007), and section links that still work off the home page.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';

const OUT = 'dist/client';

function htmlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

const all = (node, name, out = []) => {
  if (node.nodeName === name) out.push(node);
  for (const child of node.childNodes ?? []) all(child, name, out);
  if (node.content) all(node.content, name, out);
  return out;
};
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const text = (node) =>
  node.nodeName === '#text'
    ? node.value
    : (node.childNodes ?? []).map(text).join('').replace(/\s+/g, ' ').trim();

const pages = htmlFiles(OUT).map((file) => ({
  name: relative(OUT, file),
  doc: parse(readFileSync(file, 'utf8')),
}));

test('there are built pages to check', () => {
  assert.ok(pages.length > 0, `no pages in ${OUT}: run npm run build first`);
});

for (const { name, doc } of pages) {
  const isHome = name === 'index.html';

  test(`${name}: one header with the home link and the content file's nav`, () => {
    const headers = all(doc, 'header');
    assert.equal(headers.length, 1, 'exactly one <header>');
    const links = all(headers[0], 'a');
    assert.equal(attr(links[0], 'aria-label'), site.a11y.home, 'the logo is the home link');
    const navs = all(headers[0], 'nav');
    assert.equal(navs.length, 1, 'one nav in the header');
    assert.deepEqual(
      all(navs[0], 'a').map(text),
      site.nav.map((item) => item.label),
      'header nav labels and order come from the content file',
    );
  });

  test(`${name}: one footer with both headings and the Privacy link`, () => {
    const footers = all(doc, 'footer');
    assert.equal(footers.length, 1, 'exactly one <footer>');
    const headings = all(footers[0], 'h2').map(text);
    assert.deepEqual(headings, [site.footer.contactHeading, site.footer.navHeading]);
    const privacy = all(footers[0], 'a').find((a) => text(a) === site.footer.privacy.label);
    assert.ok(privacy, 'the footer has a Privacy link');
    assert.equal(attr(privacy, 'href'), site.footer.privacy.href);
  });

  test(`${name}: no LinkedIn link (D-0007)`, () => {
    const hrefs = all(doc, 'a').map((a) => attr(a, 'href') ?? '');
    assert.ok(!hrefs.some((h) => /linkedin/i.test(h)));
  });

  test(`${name}: section links work on this page`, () => {
    for (const a of all(doc, 'a')) {
      const href = attr(a, 'href') ?? '';
      if (isHome) continue;
      assert.ok(
        !href.startsWith('#'),
        `"${href}" on ${name} must point to the home page ("/${href}")`,
      );
    }
  });
}
