// Guarantee (T-10): attaching zenacel.com must not switch off the
// workers.dev address or the PR preview links. Wrangler turns both off by
// default as soon as `routes` (or `route`) appear in its config (read in
// Wrangler 4.172's source, INS-0014); the domain is attached in the
// Cloudflare dashboard instead (docs/product/DOMAIN_SETUP.md). If routes are
// ever added here, `workers_dev` and `preview_urls` must say true outright.
// Also: the owner's guide names the same Worker and domain as the code.
// Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { dirname, join } from 'node:path';

// The config `wrangler deploy` really uses: the adapter writes it and points
// to it from .wrangler/deploy/config.json (dist/client/ for a static site,
// dist/server/ once a page runs per request, T-11).
function deployConfigFile() {
  const pointer = '.wrangler/deploy/config.json';
  assert.ok(existsSync(pointer), `${pointer} missing: run npm run build first`);
  return join('.wrangler/deploy', JSON.parse(readFileSync(pointer, 'utf8')).configPath);
}

function readJsonc(file) {
  const { config, error } = ts.parseConfigFileTextToJson(file, readFileSync(file, 'utf8'));
  assert.equal(error, undefined, `${file} does not parse`);
  return config;
}

function assertPreviewsStayOn(config, file) {
  const routes = [...(config.routes ?? []), ...(config.route ? [config.route] : [])];
  if (routes.length === 0) return;
  assert.equal(config.workers_dev, true, `${file}: routes set, so workers_dev must be true`);
  assert.equal(config.preview_urls, true, `${file}: routes set, so preview_urls must be true`);
}

test('wrangler.jsonc keeps workers.dev and PR previews on', () => {
  const config = readJsonc('wrangler.jsonc');
  assert.notEqual(config.workers_dev, false, 'workers_dev must not be false');
  assert.notEqual(config.preview_urls, false, 'preview_urls must not be false');
  assertPreviewsStayOn(config, 'wrangler.jsonc');
});

test('the deploy config the adapter generates keeps them on too', () => {
  const file = deployConfigFile();
  assert.ok(existsSync(file), `${file} missing: run npm run build first`);
  const config = JSON.parse(readFileSync(file, 'utf8'));
  assert.notEqual(config.workers_dev, false);
  assert.notEqual(config.preview_urls, false);
  assertPreviewsStayOn(config, file);
});

test('the domain guide names the Worker and the domain the code uses', () => {
  const guide = readFileSync('docs/product/DOMAIN_SETUP.md', 'utf8');
  const { name } = readJsonc('wrangler.jsonc');
  const site = readFileSync('astro.config.mjs', 'utf8').match(/site:\s*'([^']+)'/)?.[1];
  assert.ok(site, 'astro.config.mjs has a site address');
  const host = new URL(site).host;
  assert.ok(guide.includes(`**${name}** Worker`), `guide names the Worker "${name}"`);
  assert.ok(guide.includes(`\`${host}\``), `guide names the domain ${host}`);
});
