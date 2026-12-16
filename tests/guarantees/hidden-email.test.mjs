// Guarantee (D-0009): while `site.contact.showEmail` is false, no built page
// shows the contact address or links to it: visitors reach Zenacel through
// the contact form only, until mail for zenacel.com is set up.
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../../src/content/site.ts';

function files(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.html') ? [full] : [];
  });
}

test('while hidden, no page shows or links the contact address', () => {
  const pages = files('dist/client');
  assert.ok(pages.length >= 3, 'run npm run build first');
  if (site.contact.showEmail) return;
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    assert.ok(!html.includes(site.contact.email), `${page} shows ${site.contact.email}`);
    assert.doesNotMatch(html, /mailto:/, `${page} has a mailto link`);
  }
});

test('while hidden, no visitor message names the address', () => {
  if (site.contact.showEmail) return;
  for (const [key, words] of Object.entries(site.contact.form)) {
    if (typeof words === 'string') assert.ok(!words.includes('@'), `form.${key}`);
  }
  for (const row of site.privacy.rows) {
    assert.ok(!row.paragraphs.join(' ').includes('@'), `privacy row ${row.id}`);
  }
});
