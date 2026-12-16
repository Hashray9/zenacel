// The contact form's server side (T-11): pure logic with a fake fetch, so no
// real network, keys or inbox (CLAUDE.md rule 8). Fake values only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LIMITS,
  RESEND_SEND_URL,
  TURNSTILE_VERIFY_URL,
  buildEmail,
  handleContact,
  isConfigured,
  parseInput,
  phoneLine,
} from '../../src/lib/contact-send.ts';

const config = {
  turnstileSecret: 'fake-turnstile-secret',
  resendApiKey: 'fake-resend-key',
  to: 'inbox@example.com',
  from: 'Website <form@example.com>',
};
const labels = { name: 'Name', email: 'Email', phone: 'Phone', need: 'What do you need?' };
const input = {
  name: 'Asha',
  email: 'asha@example.com',
  phone: '90000 00000',
  country: 'IN',
  need: 'A booking tool.',
  token: 'tok',
};

/** A fake fetch: answers by URL and records every call. */
function fakeFetch({ turnstile = { success: true }, resendOk = true, throwOn } = {}) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: String(url), init });
    if (throwOn && String(url) === throwOn) throw new Error('network down');
    if (String(url) === TURNSTILE_VERIFY_URL) return Response.json(turnstile);
    if (String(url) === RESEND_SEND_URL)
      return new Response('{}', { status: resendOk ? 200 : 422 });
    throw new Error(`unexpected ${url}`);
  };
  return { fn, calls };
}

const run = (over = {}) => {
  const f = fakeFetch(over.fake);
  return handleContact({
    input: 'input' in over ? over.input : input,
    config: over.config ?? config,
    labels,
    fetch: f.fn,
    remoteIp: '203.0.113.7',
  }).then((outcome) => ({ outcome, calls: f.calls }));
};

test('without every key and both addresses: not-configured, nothing called', async () => {
  for (const missing of ['turnstileSecret', 'resendApiKey', 'to', 'from']) {
    const { outcome, calls } = await run({ config: { ...config, [missing]: '  ' } });
    assert.deepEqual(outcome, { status: 503, code: 'not-configured' }, missing);
    assert.equal(calls.length, 0);
  }
  assert.equal(isConfigured({}), false);
  assert.equal(isConfigured(config), true);
});

test('bad or missing fields: invalid, nothing called', async () => {
  const bad = [
    null,
    { ...input, name: ' ' },
    { ...input, email: 'not-an-email' },
    { ...input, token: '' },
    { ...input, name: 'x'.repeat(LIMITS.name + 1) },
    { ...input, need: 'x'.repeat(LIMITS.need + 1) },
  ];
  for (const b of bad) {
    const { outcome, calls } = await run({ input: b });
    assert.deepEqual(outcome, { status: 400, code: 'invalid' });
    assert.equal(calls.length, 0);
  }
});

test('Turnstile says no, or cannot be reached: spam-check, no email', async () => {
  for (const fake of [{ turnstile: { success: false } }, { throwOn: TURNSTILE_VERIFY_URL }]) {
    const { outcome, calls } = await run({ fake });
    assert.deepEqual(outcome, { status: 403, code: 'spam-check' });
    assert.ok(calls.every((c) => c.url !== RESEND_SEND_URL));
  }
});

test('Turnstile gets the secret, the token and the visitor IP', async () => {
  const { calls } = await run();
  const body = calls[0].init.body;
  assert.equal(calls[0].url, TURNSTILE_VERIFY_URL);
  assert.equal(body.get('secret'), config.turnstileSecret);
  assert.equal(body.get('response'), 'tok');
  assert.equal(body.get('remoteip'), '203.0.113.7');
});

test('a good form is sent once to the inbox, reply going to the visitor', async () => {
  const { outcome, calls } = await run();
  assert.deepEqual(outcome, { status: 200, code: 'sent' });
  const send = calls.filter((c) => c.url === RESEND_SEND_URL);
  assert.equal(send.length, 1);
  assert.equal(send[0].init.headers.Authorization, `Bearer ${config.resendApiKey}`);
  const email = JSON.parse(send[0].init.body);
  assert.deepEqual(email.to, [config.to]);
  assert.equal(email.from, config.from);
  assert.equal(email.reply_to, input.email);
  assert.match(email.text, /Name: Asha/);
  assert.match(email.text, /Phone: \+91 9000000000/);
  assert.match(email.text, /A booking tool\./);
});

test('Resend refuses or cannot be reached: send-failed', async () => {
  for (const fake of [{ resendOk: false }, { throwOn: RESEND_SEND_URL }]) {
    const { outcome } = await run({ fake });
    assert.deepEqual(outcome, { status: 502, code: 'send-failed' });
  }
});

test('the subject is one line even if the name has line breaks', () => {
  const email = buildEmail({ ...input, name: 'Asha\r\nBcc: x@example.com' }, config, labels);
  assert.doesNotMatch(email.subject, /[\r\n]/);
});

test('parseInput keeps only the form shape', () => {
  assert.equal(parseInput(null), null);
  assert.equal(parseInput('text'), null);
  assert.equal(parseInput({ email: 'a@example.com' }), null);
  assert.deepEqual(parseInput({ name: 'A', email: 'a@example.com', extra: 1 }), {
    name: 'A',
    email: 'a@example.com',
    phone: '',
    country: '',
    need: '',
    token: '',
  });
});

test('the phone is required and must fit the chosen country (owner, 2026-12-16)', async () => {
  for (const bad of [
    { ...input, phone: '' },
    { ...input, phone: '90000' },
    { ...input, phone: '90000 000000' },
    { ...input, country: 'ZZ' },
    { ...input, country: '' },
    { ...input, phone: 'x'.repeat(LIMITS.phone + 1) },
  ]) {
    const { outcome, calls } = await run({ input: bad });
    assert.deepEqual(outcome, { status: 400, code: 'invalid' }, JSON.stringify(bad));
    assert.equal(calls.length, 0);
  }
  const uk = await run({ input: { ...input, phone: '01000 000000', country: 'GB' } });
  assert.deepEqual(uk.outcome, { status: 200, code: 'sent' });
});

test('the email shows the phone with its country code', () => {
  assert.equal(phoneLine({ ...input, phone: '+91 90000-00000' }), '+91 9000000000');
  assert.equal(phoneLine({ ...input, phone: '(555) 010-0000', country: 'US' }), '+1 5550100000');
});
