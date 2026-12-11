// The contact form's checks (DESIGN.md §7 form messages): pure logic, no page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactProblems } from '../../src/lib/contact-check.ts';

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
