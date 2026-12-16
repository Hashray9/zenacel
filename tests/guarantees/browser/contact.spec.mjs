// Guarantee (T-11): the contact form in a real browser, and /api/contact as
// Cloudflare runs it (wrangler dev, no keys: the test build has none).
// - Today (no site key, no secrets): a correct form says "not connected
//   yet", posts nothing and loads nothing from outside.
// - The endpoint takes only POST from the site itself, and answers
//   `not-configured` while the keys and inbox are not saved.
// - With a site key (simulated: Turnstile and the endpoint are faked inside
//   the test browser, never the real services), a correct form is sent with
//   the token, the visitor sees the "sent" message and the form clears; a
//   failure shows the "could not be sent" message.
// Append-only: never weaken.
import { test, expect } from '@playwright/test';
import { site } from '../../../src/content/site.ts';

const { form } = site.contact;
test.use({ reducedMotion: 'reduce' });

async function fill(page) {
  const contact = page.locator('[data-contact-form]');
  await contact.getByLabel(form.name).fill('Asha Example');
  await contact.getByLabel(form.email).fill('asha@example.com');
  await contact.getByLabel(form.phone).fill('90000 00000');
  await contact.getByLabel(form.need).fill('A booking tool for our clinic.');
  return contact;
}

test('without keys the form says "not connected yet" and sends nothing', async ({ page }) => {
  const outside = [];
  const posts = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) outside.push(r.url());
    if (r.method() === 'POST') posts.push(r.url());
  });
  await page.goto('/');
  const contact = await fill(page);
  await contact.getByRole('button', { name: form.send }).click();
  await expect(contact.locator('[data-form-message]')).toHaveText(form.notConnected);
  expect(posts).toEqual([]);
  expect(outside).toEqual([]);
});

test('/api/contact: POST only, from this site only, not-configured without keys', async ({
  request,
  baseURL,
}) => {
  const body = { name: 'Asha', email: 'asha@example.com', need: 'x', token: 'fake-token' };
  expect((await request.get('/api/contact')).status()).toBe(405);
  const foreign = await request.post('/api/contact', {
    data: body,
    headers: { Origin: 'https://example.com' },
  });
  expect(foreign.status()).toBe(403);
  const own = await request.post('/api/contact', { data: body, headers: { Origin: baseURL } });
  expect(own.status()).toBe(503);
  expect(await own.json()).toEqual({ code: 'not-configured' });
  expect(own.headers()['cache-control']).toBe('no-store');
});

/** The home page as if built with a site key, Turnstile faked, endpoint faked. */
async function configured(page, answer) {
  const sent = [];
  await page.route('**/', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    const html = (await response.text()).replace(
      'data-contact-form',
      'data-contact-form data-sitekey="fake-site-key" data-endpoint="/api/contact"',
    );
    await route.fulfill({ response, body: html });
  });
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: 'window.turnstile = { render(el, o) { setTimeout(() => o.callback("fake-token"), 10); return "w1"; }, reset() {} };',
    }),
  );
  await page.route('**/api/contact', async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: answer.status, json: { code: answer.code } });
  });
  return sent;
}

test('with a site key a correct form is sent with the token and then cleared', async ({ page }) => {
  const sent = await configured(page, { status: 200, code: 'sent' });
  await page.goto('/');
  const contact = await fill(page);
  await contact.getByRole('button', { name: form.send }).click();
  await expect(contact.locator('[data-form-message]')).toHaveText(form.sent);
  expect(sent).toEqual([
    {
      name: 'Asha Example',
      email: 'asha@example.com',
      phone: '9000000000',
      country: 'IN',
      need: 'A booking tool for our clinic.',
      token: 'fake-token',
    },
  ]);
  await expect(contact.getByLabel(form.name)).toHaveValue('');
});

test('with a site key a failed send says so and keeps what was typed', async ({ page }) => {
  await configured(page, { status: 502, code: 'send-failed' });
  await page.goto('/');
  const contact = await fill(page);
  await contact.getByRole('button', { name: form.send }).click();
  await expect(contact.locator('[data-form-message]')).toHaveText(form.failed);
  await expect(contact.getByLabel(form.name)).toHaveValue('Asha Example');
});

test('an empty or wrong form is stopped in the page, never posted', async ({ page }) => {
  const sent = await configured(page, { status: 200, code: 'sent' });
  await page.goto('/');
  const contact = page.locator('[data-contact-form]');
  await contact.getByRole('button', { name: form.send }).click();
  await expect(contact.locator('[data-form-message]')).toHaveText(form.invalid);
  expect(sent).toEqual([]);
});

test.describe('without JavaScript (D-0009: email hidden, so the form is the only way)', () => {
  test.use({ javaScriptEnabled: false });

  test('the form says it needs JavaScript', async ({ page }) => {
    test.skip(site.contact.showEmail, 'with the email shown, the form falls back to mailto');
    await page.goto('/');
    await expect(page.locator('[data-form-message]')).toHaveText(form.noScript);
  });
});

test('a plain (no JavaScript) post to /api/contact goes back to the form, sending nothing', async ({
  request,
  baseURL,
}) => {
  const plain = await request.post('/api/contact', {
    form: { name: 'Asha', email: 'asha@example.com', need: 'x' },
    headers: { Origin: baseURL },
    maxRedirects: 0,
  });
  expect(plain.status()).toBe(303);
  expect(plain.headers()['location']).toBe('/#contact');
});

test('with JavaScript the "needs JavaScript" line is cleared at once', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-form-message]')).toHaveText('');
});

test.describe('phone with country code and flag (owner, 2026-12-16)', () => {
  test('choosing a country shows its flag', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator('[data-contact-form]');
    const flag = contact.locator('[data-phone-flag]');
    await expect(flag).toHaveAttribute('src', '/flags/in.svg');
    const label = form.countries.find((l) => l.startsWith('United Kingdom'));
    await contact.getByLabel(form.countryCode).selectOption({ label });
    await expect(flag).toHaveAttribute('src', '/flags/gb.svg');
    expect(await flag.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  });

  test('a phone that does not fit the country is stopped in the page', async ({ page }) => {
    const sent = await configured(page, { status: 200, code: 'sent' });
    await page.goto('/');
    const contact = await fill(page);
    await contact.getByLabel(form.phone).fill('90000');
    await contact.getByRole('button', { name: form.send }).click();
    await expect(contact.locator('[data-form-message]')).toHaveText(form.invalidPhone);
    await expect(contact.getByLabel(form.phone)).toBeFocused();
    expect(sent).toEqual([]);
  });

  test('another country sends its own code (UK number with its leading 0)', async ({ page }) => {
    const sent = await configured(page, { status: 200, code: 'sent' });
    await page.goto('/');
    const contact = await fill(page);
    const label = form.countries.find((l) => l.startsWith('United Kingdom'));
    await contact.getByLabel(form.countryCode).selectOption({ label });
    await contact.getByLabel(form.phone).fill('01000 000000');
    await contact.getByRole('button', { name: form.send }).click();
    await expect(contact.locator('[data-form-message]')).toHaveText(form.sent);
    expect(sent[0].country).toBe('GB');
    expect(sent[0].phone).toBe('1000000000');
  });
});

test.describe('the number box takes only what the country allows (owner, 2026-12-16)', () => {
  const box = (page) => page.locator('[data-contact-form]').getByLabel(form.phone);
  const pick = (page, start) =>
    page
      .locator('[data-contact-form]')
      .getByLabel(form.countryCode)
      .selectOption({ label: form.countries.find((l) => l.startsWith(start)) });

  test('letters and signs never stay in the box', async ({ page }) => {
    await page.goto('/');
    await box(page).pressSequentially('9a0b0-0c0 0x0y0z00');
    await expect(box(page)).toHaveValue('9000000000');
    await box(page).fill('');
    await box(page).pressSequentially('abc!@#');
    await expect(box(page)).toHaveValue('');
  });

  test('India stops at 10 digits', async ({ page }) => {
    await page.goto('/');
    await box(page).pressSequentially('900000000012345');
    await expect(box(page)).toHaveValue('9000000000');
  });

  test('a pasted +91 number and a home 0 are cleaned', async ({ page }) => {
    await page.goto('/');
    await box(page).fill('+91 90000 00000');
    await expect(box(page)).toHaveValue('9000000000');
    await box(page).fill('090000 00000');
    await expect(box(page)).toHaveValue('9000000000');
  });

  test('another country uses its own length; switching cuts a longer number', async ({ page }) => {
    await page.goto('/');
    await box(page).fill('9000000000');
    await pick(page, 'United Arab Emirates');
    await expect(box(page)).toHaveValue('900000000');
    await box(page).pressSequentially('123');
    await expect(box(page)).toHaveValue('900000000', { timeout: 2000 });
    await pick(page, 'United States');
    await box(page).fill('1 555 010 0000 99');
    await expect(box(page)).toHaveValue('5550100000');
  });
});
