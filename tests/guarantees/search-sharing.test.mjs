// Guarantee (T-09): search and sharing. Every real page names its one
// official address (canonical, on https://zenacel.com, D-0008) and carries
// the share tags; the not-found page is never listed. The sitemap lists
// exactly the real pages, robots.txt points to it, the icons and the share
// image exist at their sizes (DESIGN.md §8), and the generated files still
// match what they are made from (`npm run images`).
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
import { faviconSvg, imageInputs, manifest } from '../../design/make-images.mjs';
import { shareImageFile } from '../../src/lib/share-image.ts';

const SITE = 'https://zenacel.com';
const dist = 'dist/client';
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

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
const textOf = (node) => {
  let s = '';
  walk(node, (n) => {
    if (n.nodeName === '#text') s += n.value;
  });
  return s.trim();
};
const metas = (doc, key, value) =>
  all(doc, (n) => n.nodeName === 'meta' && attr(n, key) === value).map((n) => attr(n, 'content'));
const links = (doc, rel) => all(doc, (n) => n.nodeName === 'link' && attr(n, 'rel') === rel);

/** Every built HTML page as its public path: index.html → "/", privacy/index.html → "/privacy/". */
function builtPages(dir = dist, prefix = '/') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!name.startsWith('_')) out.push(...builtPages(full, `${prefix}${name}/`));
    } else if (name === 'index.html') out.push({ path: prefix, file: full });
    else if (name.endsWith('.html')) out.push({ path: `${prefix}${name}`, file: full });
  }
  return out;
}
const pages = existsSync(dist) ? builtPages() : [];
const realPages = pages.filter((p) => p.path !== '/404.html');

/** Width and height from a PNG's header. */
function pngSize(file) {
  const b = readFileSync(file);
  assert.equal(b.toString('ascii', 1, 4), 'PNG', `${file} is not a PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

test('the site is built with a home page, a privacy page and a not-found page', () => {
  assert.deepEqual(pages.map((p) => p.path).sort(), ['/', '/404.html', '/privacy/']);
});

test('every real page has one canonical address on zenacel.com, ending in a slash', () => {
  for (const p of realPages) {
    const doc = parse(read(p.file));
    const canon = links(doc, 'canonical');
    assert.equal(canon.length, 1, `${p.path}: one canonical link`);
    assert.equal(attr(canon[0], 'href'), `${SITE}${p.path}`);
    assert.deepEqual(metas(doc, 'property', 'og:url'), [`${SITE}${p.path}`]);
    assert.deepEqual(metas(doc, 'name', 'robots'), [], `${p.path} must not say noindex`);
  }
});

test('the not-found page says noindex and claims no address', () => {
  const doc = parse(read(`${dist}/404.html`));
  assert.deepEqual(metas(doc, 'name', 'robots'), ['noindex']);
  assert.equal(links(doc, 'canonical').length, 0);
  assert.deepEqual(metas(doc, 'property', 'og:url'), []);
});

test('share tags repeat the page title and description and point to the share image', () => {
  for (const p of pages) {
    const doc = parse(read(p.file));
    const title = textOf(all(doc, (n) => n.nodeName === 'title')[0]);
    const description = metas(doc, 'name', 'description')[0];
    assert.ok(description, `${p.path}: description`);
    assert.deepEqual(metas(doc, 'property', 'og:title'), [title]);
    assert.deepEqual(metas(doc, 'property', 'og:description'), [description]);
    assert.deepEqual(metas(doc, 'property', 'og:type'), ['website']);
    assert.deepEqual(metas(doc, 'property', 'og:image'), [`${SITE}${shareImageFile.path}`]);
    assert.deepEqual(metas(doc, 'property', 'og:image:width'), [String(shareImageFile.width)]);
    assert.deepEqual(metas(doc, 'property', 'og:image:height'), [String(shareImageFile.height)]);
    assert.deepEqual(metas(doc, 'name', 'twitter:card'), ['summary_large_image']);
  }
});

test('the share image is a 1200 x 630 PNG (DESIGN.md §8)', () => {
  const file = `${dist}${shareImageFile.path}`;
  assert.ok(existsSync(file), `${file} missing`);
  assert.deepEqual(pngSize(file), { width: 1200, height: 630 });
});

test('icons: SVG favicon plus 32, 180 and 512 px PNGs, linked from every page (§8)', () => {
  const sizes = { 'favicon-32.png': 32, 'apple-touch-icon.png': 180, 'icon-512.png': 512 };
  for (const [file, size] of Object.entries(sizes)) {
    assert.deepEqual(pngSize(`${dist}/${file}`), { width: size, height: size }, file);
  }
  assert.ok(existsSync(`${dist}/favicon.svg`));
  for (const p of pages) {
    const doc = parse(read(p.file));
    const icons = links(doc, 'icon').map((n) => attr(n, 'href'));
    assert.deepEqual(icons.sort(), ['/favicon-32.png', '/favicon.svg'], p.path);
    assert.deepEqual(
      links(doc, 'apple-touch-icon').map((n) => attr(n, 'href')),
      ['/apple-touch-icon.png'],
    );
    const webManifest = links(doc, 'manifest').map((n) => attr(n, 'href'));
    assert.deepEqual(webManifest, ['/site.webmanifest']);
  }
  const icons = JSON.parse(read(`${dist}/site.webmanifest`)).icons.map((i) => i.src);
  for (const src of icons) assert.ok(existsSync(`${dist}${src}`), `manifest icon ${src}`);
});

test('the sitemap lists exactly the real pages, by their canonical address', () => {
  const index = read(`${dist}/sitemap-index.xml`);
  const parts = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(parts.length > 0, 'sitemap-index.xml lists its parts');
  const listed = parts.flatMap((url) => {
    assert.ok(url.startsWith(`${SITE}/`), url);
    const part = read(`${dist}${new URL(url).pathname}`);
    return [...part.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  });
  assert.deepEqual(listed.sort(), realPages.map((p) => `${SITE}${p.path}`).sort());
});

test('robots.txt allows every page and names the sitemap', () => {
  const robots = read(`${dist}/robots.txt`);
  assert.match(robots, /^User-agent: \*$/m);
  assert.doesNotMatch(robots, /^Disallow: \/\s*$/m, 'nothing is blocked');
  assert.match(robots, new RegExp(`^Sitemap: ${SITE}/sitemap-index.xml$`, 'm'));
});

test('generated icons, manifest and share image match their inputs (else: npm run images)', () => {
  const hint = 'out of date: run `npm run images` and commit public/ and design/images.lock.json';
  assert.equal(read('public/favicon.svg'), faviconSvg(), `public/favicon.svg ${hint}`);
  assert.equal(read('public/site.webmanifest'), manifest(), `public/site.webmanifest ${hint}`);
  assert.deepEqual(JSON.parse(read('design/images.lock.json')), imageInputs(), `PNGs ${hint}`);
});
