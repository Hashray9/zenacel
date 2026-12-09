// Guarantee (T-02): the style guards still catch what they exist to catch.
// If someone loosens a rule in scripts/project.config.mjs or
// stylelint.config.mjs, these fail. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import stylelint from 'stylelint';
import config from '../../scripts/project.config.mjs';

const rule = (name) => {
  const found = config.rules.find((r) => r.name === name);
  assert.ok(found, `project rule "${name}" exists`);
  return found;
};

test('project rule refuses hard-coded colours in components', () => {
  const r = rule('no-hard-coded-colours');
  assert.ok(r.files.test('src/components/Hero.astro'));
  assert.ok(r.files.test('src/scripts/dot-grid.ts'));
  for (const bad of ['color: #ff0000;', 'fill="#FFF"', 'rgba(0, 0, 0, 0.5)', 'hsl(0 0% 50%)']) {
    assert.ok(r.forbid.test(bad), `catches ${bad}`);
  }
  assert.ok(!r.forbid.test('class="bg-bg text-ink"'), 'allows theme classes');
  assert.ok(r.except?.test('src/styles/theme.css'), 'the theme is the one exception');
});

test('project rule refuses Tailwind arbitrary values', () => {
  const r = rule('no-tailwind-arbitrary-values');
  assert.ok(r.files.test('src/components/Hero.astro'));
  for (const bad of [
    '<div class="py-[130px]">',
    '<p class="md:text-[#fff]">',
    "class='w-[190px]'",
  ]) {
    assert.ok(r.forbid.test(bad), `catches ${bad}`);
  }
  assert.ok(!r.forbid.test('<div class="py-section max-md:grid-cols-1">'), 'allows theme classes');
});

test('project rule refuses UI frameworks and animation libraries', () => {
  const r = rule('no-ui-framework-or-animation-library');
  for (const bad of [
    "import gsap from 'gsap';",
    "import { motion } from 'framer-motion';",
    "from 'react'",
  ]) {
    assert.ok(r.forbid.test(bad), `catches ${bad}`);
  }
});

const lint = async (code, codeFilename) =>
  (
    await stylelint.lint({ code, codeFilename, configFile: 'stylelint.config.mjs' })
  ).results[0].warnings.map((w) => w.rule);

test('Stylelint refuses raw colours, sizes, radii and shadows in components', async () => {
  const rules = await lint(
    `<p class="a">x</p>
<style>
  .a { color: #ff0000; padding: 40px; border-radius: 4px; box-shadow: 0 0 4px var(--color-ink); }
  .b { background: linear-gradient(var(--color-bg), var(--color-ink)); color: white; }
</style>`,
    'src/components/Probe.astro',
  );
  for (const expected of [
    'color-no-hex',
    'unit-disallowed-list',
    'declaration-property-value-disallowed-list',
    'function-disallowed-list',
    'color-named',
  ]) {
    assert.ok(rules.includes(expected), `Stylelint reports ${expected} (got: ${rules.join(', ')})`);
  }
});

test('Stylelint allows theme variables in components', async () => {
  const rules = await lint(
    `<style>.a { color: var(--color-ink); padding: var(--spacing-row); border-radius: 0; }</style>`,
    'src/components/Probe.astro',
  );
  assert.deepEqual(rules, []);
});

test('Stylelint lets the theme hold raw values, but never a radius', async () => {
  const ok = await lint(':root { --x: #0a0a0a; --y: 2.5rem; }', 'src/styles/theme.css');
  assert.deepEqual(ok, []);
  const bad = await lint('.a { border-radius: 4px; }', 'src/styles/theme.css');
  assert.ok(bad.includes('declaration-property-value-disallowed-list'));
});
