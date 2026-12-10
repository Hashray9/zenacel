// Guarantee (T-13, P-0001): a class that produces no CSS fails `npm test`.
// Typos, Tailwind defaults the theme removed, and component class names used
// outside the component that styles them are caught; theme classes and a
// component's own styled classes pass. Uses eslint.config.mjs as it is, so
// loosening it makes these fail. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ESLint } from 'eslint';
import { ownClasses } from '../../eslint.config.mjs';

const eslint = new ESLint();

/** Unknown class names ESLint reports for `code`, linted as if at `filePath`. */
async function unknown(code, filePath) {
  const [result] = await eslint.lintText(code, { filePath });
  const fatal = result.messages.filter((m) => m.fatal);
  assert.deepEqual(fatal, [], `the file parses: ${fatal.map((m) => m.message).join('; ')}`);
  return result.messages
    .filter((m) => m.ruleId === 'better-tailwindcss/no-unknown-classes')
    .map((m) => /Unknown class detected: (\S+)/.exec(m.message)?.[1]);
}

test('typos and removed Tailwind defaults are reported', async () => {
  const found = await unknown(
    `---
const on = true;
---
<div class="text-hreo shadow-lg text-red-500 rounded-lg text-xl"></div>
<div class:list={['mt-principle', on && 'max-md:pt-nope', { 'bg-panelx': on }]}></div>`,
    'src/components/GuardProbe.astro',
  );
  assert.deepEqual(found.sort(), [
    'bg-panelx',
    'max-md:pt-nope',
    'rounded-lg',
    'shadow-lg',
    'text-hreo',
    'text-red-500',
    'text-xl',
  ]);
});

test('theme classes, with and without breakpoints, pass', async () => {
  const found = await unknown(
    `<div class="text-hero text-sub bg-ink py-section grid-cols-row max-md:grid-cols-1 max-sm:hidden gap-6 border-ln2 border-t"></div>`,
    'src/components/GuardProbe.astro',
  );
  assert.deepEqual(found, []);
});

test("a component's own class passes there and nowhere else", async () => {
  // Real components: Hero.astro styles mark-line, LineLink.astro styles line-link.
  // (The allowed names are read from the files on disk when ESLint starts.)
  const here = await unknown(
    readFileSync('src/components/Hero.astro', 'utf8'),
    'src/components/Hero.astro',
  );
  assert.deepEqual(here, [], 'styled in its own <style> block');
  assert.ok(ownClasses(readFileSync('src/components/Hero.astro', 'utf8')).includes('mark-line'));
  const elsewhere = await unknown(
    `<p class="mark-line line-link">x</p>`,
    'src/components/GuardProbe.astro',
  );
  assert.deepEqual(elsewhere.sort(), ['line-link', 'mark-line']);
});

test('own class names are read from <style> blocks, not comments', () => {
  assert.deepEqual(
    ownClasses(`<style>
  /* .commented-out { } */
  .line-link:hover::before, .a .b-c { transform: scaleX(1); }
  @media (prefers-reduced-motion: no-preference) { .mark-line { opacity: var(--x); } }
</style>`),
    ['a', 'b-c', 'line-link', 'mark-line'],
  );
  assert.deepEqual(ownClasses('<p class="x">no style</p>'), []);
});

test('every component in src/ passes today', async () => {
  const results = await eslint.lintFiles(['src']);
  const problems = results.flatMap((r) =>
    r.messages.map((m) => `${r.filePath}:${m.line} ${m.message}`),
  );
  assert.deepEqual(problems, []);
});
