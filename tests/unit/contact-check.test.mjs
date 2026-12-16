// The contact form's checks (DESIGN.md §7 form messages): pure logic, no page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contactProblems,
  maxDigits,
  phoneDigits,
  typedPhone,
} from '../../src/lib/contact-check.ts';
import { countries } from '../../src/content/countries.ts';

const BAD = [
  '',
  'person',
  'person@',
  '@example.com',
  'a@example',
  'a@@example.com',
  'a b@example.com',
];
const GOOD = ['a@example.com', 'first.last@mail.example.com', '  a@example.com  '];
const ok = { name: 'Test Person', email: 'person@example.com' };

test('a name and a valid email pass', () => {
  assert.deepEqual(contactProblems(ok), []);
});

test('an empty or blank name is a problem', () => {
  assert.deepEqual(contactProblems({ ...ok, name: '' }), ['name']);
  assert.deepEqual(contactProblems({ ...ok, name: '   ' }), ['name']);
});

test('an email needs one @, text on both sides and a dot after it', () => {
  for (const email of BAD) {
    assert.deepEqual(contactProblems({ ...ok, email }), ['email'], `"${email}"`);
  }
  for (const email of GOOD) {
    assert.deepEqual(contactProblems({ ...ok, email }), [], `"${email}"`);
  }
});

test('both problems come back in page order', () => {
  assert.deepEqual(contactProblems({ name: '', email: 'x' }), ['name', 'email']);
});

const rule = (iso) => countries.find((c) => c.iso === iso);
const IN = rule('IN');

test('India takes exactly 10 digits (owner, 2026-12-16)', () => {
  assert.deepEqual(IN.lengths, [10]);
  assert.equal(phoneDigits('9000000000', IN), '9000000000');
  assert.equal(phoneDigits('900004321', IN), null, '9 digits');
  assert.equal(phoneDigits('90000000001', IN), null, '11 digits');
});

test('spaces, dashes, brackets, +91, 0091 and a leading 0 are forgiven', () => {
  for (const raw of [
    '90000 00000',
    '90000-00000',
    '(90000) 00000',
    '+91 90000 00000',
    '+919000000000',
    '0091 90000 00000',
    '090000 00000',
  ]) {
    assert.equal(phoneDigits(raw, IN), '9000000000', raw);
  }
});

test('letters, another country code or an empty number are refused', () => {
  for (const raw of ['', '   ', '90000abcde', '+1 555 010 0000']) {
    assert.equal(phoneDigits(raw, IN), null, raw);
  }
});

test('other countries use their own lengths (UK 10 after its 0, US 10, UAE 9)', () => {
  assert.equal(phoneDigits('01000 000000', rule('GB')), '1000000000');
  assert.equal(phoneDigits('+1 (555) 010-0000', rule('US')), '5550100000');
  assert.equal(phoneDigits('050 123 4567', rule('AE')), '501234567');
});

test('the phone is a problem when missing, wrong or for an unknown country', () => {
  assert.deepEqual(contactProblems({ ...ok, phone: '', rule: IN }), ['phone']);
  assert.deepEqual(contactProblems({ ...ok, phone: '12345', rule: IN }), ['phone']);
  assert.deepEqual(contactProblems({ ...ok, phone: '9000000000', rule: null }), ['phone']);
  assert.deepEqual(contactProblems({ ...ok, phone: '9000000000', rule: IN }), []);
  assert.deepEqual(contactProblems({ name: '', email: 'x', phone: '', rule: IN }), [
    'name',
    'email',
    'phone',
  ]);
});

test('typing keeps digits only, India stops at 10 (owner, 2026-12-16)', () => {
  assert.equal(typedPhone('90000abc00000', IN), '9000000000');
  assert.equal(typedPhone('abc', IN), '');
  assert.equal(typedPhone('9000000000999', IN), '9000000000', 'no more than 10');
  assert.equal(typedPhone('90000 00000', IN), '9000000000', 'spaces go');
  assert.equal(typedPhone('+91 90000 00000', IN), '9000000000', 'a pasted +91 goes');
  assert.equal(typedPhone('0091 90000 00000', IN), '9000000000');
  assert.equal(typedPhone('090000 00000', IN), '9000000000', 'the home 0 goes');
});

test('typing follows the chosen country', () => {
  assert.equal(maxDigits(rule('AE')), 9);
  assert.equal(typedPhone('0500000000000', rule('AE')), '500000000', 'UAE: 0 dropped, 9 digits');
  assert.equal(typedPhone('01000 000000', rule('GB')), '1000000000', 'UK: 0 dropped');
  assert.equal(typedPhone('1 555 010 0000', rule('US')), '5550100000', 'US: the home 1 dropped');
  assert.equal(rule('RU').trunk, '', 'Russia keeps a leading 8 (812… is real)');
  assert.equal(rule('IT').trunk, '', 'Italy keeps its leading 0');
  assert.equal(typedPhone('0600000000', rule('IT')).startsWith('0'), true);
});

test('every country typed in full passes the check', () => {
  for (const c of countries) {
    const full = '5'.repeat(maxDigits(c));
    assert.equal(typedPhone(full, c), full, c.iso);
    assert.equal(phoneDigits(typedPhone(full, c), c), full, c.iso);
  }
});
