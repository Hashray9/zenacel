// Guarantee (T-12): visitor stats stay small and honest. A normal build (no
// token, not Cloudflare's main-branch build) ships no stats script, so
// previews, CI and tests measure nothing. The only outside script any page
// may load is Cloudflare's beacon, added only through src/lib/analytics.ts.
// The privacy page says that visits are counted, without cookies.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BEACON_SRC } from '../../src/lib/analytics.ts';
import { site } from '../../src/content/site.ts';

function files(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full, keep) : keep(full) ? [full] : [];
  });
}
const pages = files('dist/client', (f) => f.endsWith('.html'));
const scriptSrcs = (html) => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);

test('a normal build ships no stats script (only the live build adds it)', () => {
  assert.ok(pages.length >= 3, 'run npm run build first');
  if (process.env.CF_WEB_ANALYTICS_TOKEN && process.env.WORKERS_CI_BRANCH === 'main') return;
  for (const page of pages) {
    assert.doesNotMatch(readFileSync(page, 'utf8'), /cloudflareinsights/, page);
  }
});

test("pages load scripts only from the site itself or Cloudflare's beacon", () => {
  for (const page of pages) {
    for (const src of scriptSrcs(readFileSync(page, 'utf8'))) {
      assert.ok(src.startsWith('/') || src === BEACON_SRC, `${page}: outside script ${src}`);
    }
  }
});

test('only src/lib/analytics.ts names the beacon; the layout adds it through beaconConfig', () => {
  const named = files('src', (f) => /\.(astro|ts|js|mjs)$/.test(f)).filter((f) =>
    readFileSync(f, 'utf8').includes('cloudflareinsights'),
  );
  assert.deepEqual(named, ['src/lib/analytics.ts']);
  const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
  assert.match(
    layout,
    /beaconConfig\(\{ token: CF_WEB_ANALYTICS_TOKEN, branch: WORKERS_CI_BRANCH \}\)/,
  );
});

test('the privacy page says visits are counted with Web Analytics and no cookies', () => {
  const row = site.privacy.rows.find((r) => r.paragraphs.join(' ').includes('Web Analytics'));
  assert.ok(row, 'a privacy row names Cloudflare Web Analytics');
  assert.match(row.paragraphs.join(' '), /no cookies/);
  const html = readFileSync('dist/client/privacy/index.html', 'utf8');
  assert.ok(html.includes(row.label), 'the row is on the built page');
});
