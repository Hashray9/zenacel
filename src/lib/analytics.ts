// Visitor stats (T-12): Cloudflare Web Analytics. The beacon goes on the
// page only for the live site: a build on the `main` branch (Cloudflare's
// Workers Builds sets WORKERS_CI_BRANCH) that has the site's token
// (CF_WEB_ANALYTICS_TOKEN, a build variable the owner saves in Cloudflare,
// docs/product/WEB_ANALYTICS_SETUP.md). Previews, CI and laptops ship none.
// Pure: the values come in as arguments, so the unit test needs no env.

/** Cloudflare's beacon script (docs: Web Analytics, manual setup). */
export const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

/** The branch Cloudflare deploys as the live site (CLOUDFLARE_SETUP.md). */
export const LIVE_BRANCH = 'main';

/** A site token is letters, digits, `-` or `_` (32 hex characters today). */
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

export interface BeaconInput {
  token?: string | undefined;
  branch?: string | undefined;
}

/** The `data-cf-beacon` value, or null when the beacon must not be added. */
export function beaconConfig({ token, branch }: BeaconInput): string | null {
  const t = token?.trim();
  if (!t || branch !== LIVE_BRANCH) return null;
  if (!TOKEN.test(t)) throw new Error('CF_WEB_ANALYTICS_TOKEN does not look like a site token');
  return JSON.stringify({ token: t });
}
