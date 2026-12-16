// Guarantee (T-07): /privacy and the 404 page as DESIGN.md §7 describes them.
// Privacy: one h1, one ruled row (section with an h2) per topic in content
// order, each paragraph from the content file, the contact email as a link,
// header and footer present, header links point back to the home page. The
// words are in DESIGN.md word for word. 404: one h1, one sentence, a link
// home, and the file the host serves for unknown addresses is built.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const privacyHtml = read('dist/client/privacy/index.html');
const notFoundHtml = read('dist/client/404.html');
const design = readFileSync('DESIGN.md', 'utf8');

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
const tag = (root, name) => all(root, (n) => n.nodeName === name);

test('/privacy and the 404 page are built', () => {
  assert.ok(privacyHtml, 'dist/client/privacy/index.html missing: run npm run build first');
  assert.ok(notFoundHtml, 'dist/client/404.html missing: run npm run build first');
});

test('privacy: title, one h1, header and footer (§7, §10)', () => {
  const doc = parse(privacyHtml);
  assert.equal(text(tag(doc, 'title')[0]), site.privacy.metaTitle);
  const h1s = tag(doc, 'h1');
  assert.equal(h1s.length, 1);
  assert.equal(text(h1s[0]), site.privacy.heading);
  assert.equal(tag(doc, 'header').length, 1);
  assert.equal(tag(doc, 'footer').length, 1);
});

test('privacy: one ruled row per topic, in order, each named by its h2 (§7, §10)', () => {
  const doc = parse(privacyHtml);
  const sections = all(doc, (n) => n.nodeName === 'section' && attr(n, 'id'));
  assert.deepEqual(
    sections.map((s) => attr(s, 'id')),
    site.privacy.rows.map((r) => r.id),
  );
  sections.forEach((section, i) => {
    const row = site.privacy.rows[i];
    const h2s = tag(section, 'h2');
    assert.equal(h2s.length, 1);
    assert.equal(text(h2s[0]), row.label);
    assert.equal(attr(section, 'aria-labelledby'), attr(h2s[0], 'id'));
    assert.deepEqual(
      tag(section, 'p').map((p) => text(p)),
      row.paragraphs,
    );
  });
});

test('privacy: covers what DESIGN.md §7 requires (collected, why, how long, deletion, who to contact)', () => {
  const labels = site.privacy.rows.map((r) => r.label.toLowerCase()).join(' | ');
  for (const topic of ['collect', 'why', 'how long', 'rights', 'contact']) {
    assert.ok(labels.includes(topic), `a row about "${topic}"`);
  }
  const body = site.privacy.rows.flatMap((r) => r.paragraphs).join(' ');
  assert.match(body, /delete/);
  assert.match(body, /withdraw/);
  assert.match(body, /Data Protection Board/);
});

test('privacy: the contact row links the email address, or the contact form while it is hidden (D-0009)', () => {
  const doc = parse(privacyHtml);
  const links = all(
    doc,
    (n) => n.nodeName === 'a' && attr(n, 'href') === `mailto:${site.contact.email}`,
  );
  if (!site.contact.showEmail) {
    assert.equal(links.length, 0, 'no mailto link while the email is hidden');
    assert.ok(!privacyHtml.includes(site.contact.email), 'the address is not on the page');
    const row = all(doc, (n) => n.nodeName === 'section' && attr(n, 'id') === 'contact')[0];
    const toForm = all(row, (n) => n.nodeName === 'a' && attr(n, 'href') === '/#contact');
    assert.ok(
      toForm.some((a) => text(a) === site.contact.label),
      'a link to the contact form',
    );
    return;
  }
  assert.ok(links.some((a) => text(a) === site.contact.email));
});

test('privacy: header links go back to the home page sections', () => {
  const doc = parse(privacyHtml);
  const nav = all(doc, (n) => attr(n, 'data-site-nav') !== undefined)[0];
  for (const link of tag(nav, 'a')) assert.match(attr(link, 'href'), /^\/#/);
});

test('privacy and 404 words are in DESIGN.md word for word (the owner reads them)', () => {
  const strings = [
    site.privacy.metaTitle,
    site.privacy.description,
    site.privacy.heading,
    ...site.privacy.rows.flatMap((r) => [r.label, ...r.paragraphs]),
    site.notFound.metaTitle,
    site.notFound.heading,
    site.notFound.text,
    site.notFound.link.label,
  ];
  for (const s of strings) assert.ok(design.includes(s), `DESIGN.md lacks: ${s}`);
});

test('404: title, one h1, one sentence and a link home (§7)', () => {
  const doc = parse(notFoundHtml);
  assert.equal(text(tag(doc, 'title')[0]), site.notFound.metaTitle);
  const h1s = tag(doc, 'h1');
  assert.equal(h1s.length, 1);
  assert.equal(text(h1s[0]), site.notFound.heading);
  const main = tag(doc, 'main')[0];
  assert.deepEqual(
    tag(main, 'p').map((p) => text(p)),
    [site.notFound.text],
  );
  const home = tag(main, 'a').filter((a) => attr(a, 'href') === site.notFound.link.href);
  assert.equal(home.length, 1);
  assert.ok(text(home[0]).startsWith(site.notFound.link.label));
});

test('the footer Privacy link and the form link both reach /privacy', () => {
  const home = parse(read('dist/client/index.html'));
  const links = all(home, (n) => n.nodeName === 'a' && attr(n, 'href') === '/privacy');
  assert.ok(links.length >= 2, 'footer and form links');
  assert.ok(existsSync('dist/client/privacy/index.html'));
});
