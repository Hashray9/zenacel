// Visitor stats (T-12): the beacon only on the live site's build, never on
// previews, in CI or on a laptop. Pure logic, values passed in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEACON_SRC, LIVE_BRANCH, beaconConfig } from '../../src/lib/analytics.ts';

const token = 'fake-token-for-tests-0000';

test('the live branch with a token gets the beacon', () => {
  assert.equal(beaconConfig({ token, branch: LIVE_BRANCH }), JSON.stringify({ token }));
  assert.equal(beaconConfig({ token: `  ${token}\n`, branch: 'main' }), JSON.stringify({ token }));
});

test('no token, an empty token, or any other branch: no beacon', () => {
  assert.equal(beaconConfig({ branch: 'main' }), null);
  assert.equal(beaconConfig({ token: '  ', branch: 'main' }), null);
  assert.equal(beaconConfig({ token }), null, 'outside Cloudflare builds (laptop, CI)');
  assert.equal(beaconConfig({ token, branch: 'claude/t12-visitor-stats' }), null, 'PR preview');
});

test('a value that is not a token stops the build instead of reaching the page', () => {
  for (const bad of ['short', '"><script>', 'token with spaces in it ok?', 'x'.repeat(65)]) {
    assert.throws(() => beaconConfig({ token: bad, branch: 'main' }), /does not look like/);
  }
});

test("the script is Cloudflare's own, over HTTPS", () => {
  assert.equal(BEACON_SRC, 'https://static.cloudflareinsights.com/beacon.min.js');
});
