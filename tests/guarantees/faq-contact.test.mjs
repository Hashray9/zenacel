// Guarantee (T-06): the FAQ and the contact block as DESIGN.md §6, §7 and §10
// describe them. FAQ: native <details> (works without JavaScript), one h3 per
// question, items in content order. Contact: the email as a mailto link, a
// form whose fields are labelled, the Send button, the privacy link, an
// aria-live message, and a working form without JavaScript. The copy for the
// messages must be in DESIGN.md word for word (the owner chose it).
// Reads dist/client (run after `npm run build`). Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { site } from '../../src/content/site.ts';

const page = 'dist/client/index.html';
const html = existsSync(page) ? readFileSync(page, 'utf8') : '';
const doc = parse(html);
const design = readFileSync('DESIGN.md', 'utf8');

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes ?? []) walk(child, visit);
  if (node.content) walk(node.content, visit);
}
function all(root, keep) {
  const out = [];
  walk(root, (n) => keep(n) && out.push(n));
  return out;
}
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const has = (node, name) => node.attrs?.some((a) => a.name === name);
const text = (node) => {
  let s = '';
  walk(node, (n) => {
    if (n.nodeName === '#text') s += n.value;
  });
  return s.replace(/\s+/g, ' ').trim();
};
const byId = (id) => all(doc, (n) => attr(n, 'id') === id)[0];
const tag = (root, name) => all(root, (n) => n.nodeName === name);
/** The field a <label> names: the one inside it, or the one its `for` points to. */
const fieldOf = (label) =>
  all(label, (n) => n.nodeName === 'input' || n.nodeName === 'textarea')[0] ??
  all(doc, (n) => attr(label, 'for') !== undefined && attr(n, 'id') === attr(label, 'for'))[0];

test('the home page is built', () => {
  assert.ok(html, `${page} missing: run npm run build first`);
});

test('FAQ and Contact come after Process, in that order, each with one h2 (§7, §10)', () => {
  const ids = all(doc, (n) => n.nodeName === 'section' && attr(n, 'id')).map((n) => attr(n, 'id'));
  assert.ok(ids.indexOf('process') < ids.indexOf('faq'));
  assert.ok(ids.indexOf('faq') < ids.indexOf('contact'));
  for (const [id, label] of [
    ['faq', site.faq.label],
    ['contact', site.contact.label],
  ]) {
    const h2s = tag(byId(id), 'h2');
    assert.equal(h2s.length, 1);
    assert.equal(text(h2s[0]), label);
    assert.equal(attr(byId(id), 'aria-labelledby'), attr(h2s[0], 'id'));
  }
});

test('FAQ: native <details> rows, each question an h3 in the summary, answers in order (§6)', () => {
  const rows = tag(byId('faq'), 'details');
  assert.equal(rows.length, site.faq.items.length);
  rows.forEach((row, i) => {
    const item = site.faq.items[i];
    const summary = tag(row, 'summary');
    assert.equal(summary.length, 1, `row ${i + 1} has one summary`);
    assert.equal(text(tag(summary[0], 'h3')[0]), item.question);
    assert.equal(text(tag(row, 'p')[0]), item.answer);
    const marker = all(summary[0], (n) => attr(n, 'aria-hidden') === 'true');
    assert.equal(text(marker[0]), site.faq.marker, 'the "+" is hidden from screen readers');
  });
});

test('FAQ: needs no JavaScript and starts closed', () => {
  for (const row of tag(byId('faq'), 'details')) assert.ok(!has(row, 'open'));
});

test('Contact: the email is a mailto link (§6), or nowhere while hidden (D-0009)', () => {
  const links = all(
    byId('contact'),
    (n) => n.nodeName === 'a' && attr(n, 'href') === `mailto:${site.contact.email}`,
  );
  if (!site.contact.showEmail) {
    assert.equal(links.length, 0, 'no mailto link while the email is hidden');
    assert.ok(!text(byId('contact')).includes(site.contact.email), 'the address is not shown');
    return;
  }
  assert.ok(links.length >= 1);
  assert.equal(text(links[0]), site.contact.email);
});

test('Contact form: four labelled fields in order (phone added 2026-12-16), names are the ones /api/contact reads (§10)', () => {
  const form = tag(byId('contact'), 'form')[0];
  assert.ok(form, 'a form');
  const labels = tag(form, 'label');
  assert.deepEqual(
    labels.map((l) => text(l)),
    [
      site.contact.form.name,
      site.contact.form.email,
      site.contact.form.phone,
      site.contact.form.need,
    ],
  );
  const fields = labels.map(fieldOf);
  assert.deepEqual(
    fields.map((f) => attr(f, 'name')),
    ['name', 'email', 'phone', 'need'],
  );
  assert.equal(attr(fields[2], 'type'), 'tel');
  assert.equal(attr(fields[2], 'autocomplete'), 'tel-national');
  assert.equal(attr(fields[1], 'type'), 'email');
  assert.equal(attr(fields[0], 'autocomplete'), 'name');
  assert.equal(attr(fields[1], 'autocomplete'), 'email');
});

test('Contact form works without JavaScript: required fields and a mailto action until T-11', () => {
  const form = tag(byId('contact'), 'form')[0];
  // While the email is hidden (D-0009) the form posts to the endpoint, which
  // sends a browser without JavaScript back to the form; the message area
  // starts with the "needs JavaScript" line.
  const noEmailAction = '/api/contact';
  assert.equal(
    attr(form, 'action'),
    site.contact.showEmail ? `mailto:${site.contact.email}` : noEmailAction,
  );
  if (!site.contact.showEmail) {
    const message = all(form, (n) => attr(n, 'data-form-message') !== undefined)[0];
    assert.equal(text(message), site.contact.form.noScript);
  }
  const [name, email, phone, need] = tag(form, 'label').map(fieldOf);
  assert.ok(has(name, 'required'));
  assert.ok(has(email, 'required'));
  assert.ok(has(phone, 'required'), 'the phone is required (owner, 2026-12-16)');
  assert.ok(!has(need, 'required'));
});

test('Contact form: Send is a button, the message is announced, the privacy link sits beside it (§6, §7, §10)', () => {
  const form = tag(byId('contact'), 'form')[0];
  const buttons = tag(form, 'button');
  assert.equal(buttons.length, 1);
  assert.equal(attr(buttons[0], 'type'), 'submit');
  assert.ok(text(buttons[0]).startsWith(site.contact.form.send));
  const message = all(form, (n) => has(n, 'data-form-message'))[0];
  assert.equal(attr(message, 'aria-live'), 'polite');
  const privacy = all(form, (n) => n.nodeName === 'a' && attr(n, 'href') === '/privacy');
  assert.equal(text(privacy[0]), site.contact.form.privacyLink.label);
});

test('the form messages come from the content file and from DESIGN.md word for word', () => {
  const form = tag(byId('contact'), 'form')[0];
  assert.equal(attr(form, 'data-invalid'), site.contact.form.invalid);
  assert.equal(attr(form, 'data-not-connected'), site.contact.form.notConnected);
  assert.ok(design.includes(site.contact.form.invalid));
  assert.ok(design.includes(site.contact.form.notConnected));
});

test('no horizontal scroll cause: the form and email use width limits from the theme', () => {
  const form = tag(byId('contact'), 'form')[0];
  assert.match(attr(form, 'class'), /\bmax-w-form\b/);
});

test('Phone: a named country list, India (+91) first and chosen, every option with its rule and a flag file', () => {
  const form = tag(byId('contact'), 'form')[0];
  const select = all(form, (n) => n.nodeName === 'select' && attr(n, 'name') === 'country')[0];
  assert.ok(select, 'a country select');
  assert.equal(attr(select, 'aria-label'), site.contact.form.countryCode);
  const options = tag(select, 'option');
  assert.deepEqual(
    options.map((o) => text(o)),
    site.contact.form.countries,
  );
  assert.equal(attr(options[0], 'value'), 'IN');
  assert.ok(has(options[0], 'selected'), 'India is chosen at the start');
  assert.equal(attr(options[0], 'data-lengths'), '10', 'India: 10 digits');
  for (const o of options) {
    assert.match(attr(o, 'data-dial'), /^\d+$/);
    assert.match(attr(o, 'data-lengths'), /^\d+( \d+)*$/);
    assert.ok(
      existsSync(`dist/client/flags/${attr(o, 'value').toLowerCase()}.svg`),
      attr(o, 'value'),
    );
  }
  const flag = all(form, (n) => attr(n, 'data-phone-flag') !== undefined)[0];
  assert.equal(attr(flag, 'src'), '/flags/in.svg');
  assert.equal(attr(flag, 'alt'), '', 'the flag is decoration: the list names the country');
});
