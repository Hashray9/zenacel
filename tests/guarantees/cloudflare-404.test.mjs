// Guarantee (T-14, P-0002): Cloudflare answers an unknown address with our own
// "Page not found" page (status 404), not an empty page. Needs three things:
// the setting in wrangler.jsonc, the Astro adapter keeping it in the config it
// generates for deploy, and the built 404.html next to it.
// Checked by hand with `wrangler dev` (map page privacy-404.md). Reads
// dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import ts from 'typescript';

// wrangler.jsonc has comments and trailing commas: let TypeScript's JSONC
// reader (a direct dev dependency) parse it.
function readJsonc(file) {
  const { config, error } = ts.parseConfigFileTextToJson(file, readFileSync(file, 'utf8'));
  assert.equal(error, undefined, `${file} does not parse`);
  return config;
}

test('wrangler.jsonc tells Cloudflare to serve 404.html for unknown addresses', () => {
  const config = readJsonc('wrangler.jsonc');
  assert.equal(config.assets?.not_found_handling, '404-page');
});

test('the deploy config the adapter generates keeps the setting', () => {
  const file = 'dist/client/wrangler.json';
  assert.ok(existsSync(file), `${file} missing: run npm run build first`);
  const config = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(config.assets?.not_found_handling, '404-page');
});

test('the 404 page Cloudflare serves is built next to the deploy config', () => {
  assert.ok(existsSync('dist/client/404.html'), 'dist/client/404.html missing');
  const html = readFileSync('dist/client/404.html', 'utf8');
  assert.match(html, /<h1[\s>]/);
});
