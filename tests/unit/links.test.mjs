// Section links point to the home page when used on another page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sectionHref } from '../../src/lib/links.ts';

test('on the home page, section links stay as they are', () => {
  assert.equal(sectionHref('#services', '/'), '#services');
  assert.equal(sectionHref('#top', '/index.html'), '#top');
});

test('on other pages, section links go back to the home page', () => {
  assert.equal(sectionHref('#services', '/privacy'), '/#services');
  assert.equal(sectionHref('#top', '/404'), '/#top');
});

test('page links are left alone', () => {
  assert.equal(sectionHref('/privacy', '/'), '/privacy');
  assert.equal(sectionHref('/privacy', '/privacy'), '/privacy');
});
