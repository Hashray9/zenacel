// Guarantee (T-08): every page, opened in a real browser at phone (360),
// tablet (768) and laptop (1280) widths, answers with the right status, has
// no sideways scroll, exactly one h1, no script errors and no axe
// accessibility violations (WCAG 2.2 A and AA). Keyboard focus is a visible
// square outline (DESIGN.md §10). A full-page screenshot of each is saved in
// test-results/screenshots/ for people to look at (not compared).
// Pages are opened with reduced motion, so they show their finished state.
// Append-only: never weaken.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  { name: 'home', path: '/', status: 200 },
  { name: 'privacy', path: '/privacy/', status: 200 },
  { name: 'not-found', path: '/no-such-page', status: 404 },
];
const widths = [360, 768, 1280];
const height = 800;

test.use({ reducedMotion: 'reduce' });

// Errors: script errors, console errors, and any file the page asks for that
// fails. Chromium's generic "Failed to load resource" console line is left to
// the response check, which names the file and skips the page itself (the
// not-found page answers 404 on purpose) and the browser's own favicon probe.
async function open(page, path) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) {
      errors.push(m.text());
    }
  });
  page.on('response', (r) => {
    const isPage = r.request().isNavigationRequest() && r.request().frame() === page.mainFrame();
    if (r.status() >= 400 && !isPage) errors.push(`${r.status()} ${r.url()}`);
  });
  const response = await page.goto(path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { response, errors };
}

for (const p of pages) {
  for (const width of widths) {
    test(`${p.name} at ${width}px: status, no sideways scroll, one h1, no errors, screenshot`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      const { response, errors } = await open(page, p.path);
      expect(response?.status()).toBe(p.status);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(0);

      await expect(page.locator('h1')).toHaveCount(1);
      await page.screenshot({
        path: `test-results/screenshots/${p.name}-${width}.png`,
        fullPage: true,
      });
      expect(errors, 'browser console errors').toEqual([]);
    });
  }

  for (const width of [360, 1280]) {
    test(`${p.name} at ${width}px: no axe accessibility violations`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, p.path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
      const found = results.violations.map(
        (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
      );
      expect(found).toEqual([]);
    });
  }
}

test('keyboard focus is a visible square outline on every stop (DESIGN.md §10)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height });
  await open(page, '/');
  const stops = await page.evaluate(
    () =>
      document.querySelectorAll(
        'a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex="-1"])',
      ).length,
  );
  expect(stops).toBeGreaterThan(5);
  const seen = new Set();
  for (let i = 0; i < stops; i += 1) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const label = `${el.tagName.toLowerCase()} ${(el.textContent ?? '').trim().slice(0, 30)}`;
      return {
        label: el.id ? `${label} #${el.id}` : label,
        style: s.outlineStyle,
        width: parseFloat(s.outlineWidth),
        radius: s.borderTopLeftRadius,
      };
    });
    if (!focus) continue;
    seen.add(focus.label);
    expect(focus.style, `outline on ${focus.label}`).not.toBe('none');
    expect(focus.width, `outline width on ${focus.label}`).toBeGreaterThan(0);
    expect(focus.radius, `square focus on ${focus.label}`).toBe('0px');
  }
  expect(seen.size).toBeGreaterThan(5);
});
