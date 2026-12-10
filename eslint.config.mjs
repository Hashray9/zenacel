// ESLint: used for one job only (P-0001, T-13). It reports any class in src/
// that produces no CSS: a typo (`text-hreo`), one of Tailwind's defaults the
// theme removed (`shadow-lg`, `text-red-500`, `rounded-lg`), or a leftover
// name nothing styles. Run by `npm run lint:classes` as part of `npm test`.
//
// What counts as styled:
// 1. a Tailwind class the theme (src/styles/theme.css) can produce;
// 2. a component's own class, only in the .astro file whose <style> block
//    defines it (`.mark-line { … }` in Hero.astro allows `mark-line` there,
//    nowhere else). Nothing to keep up by hand.
import { globSync, readFileSync } from 'node:fs';
import betterTailwind from 'eslint-plugin-better-tailwindcss';
import * as astroParser from 'astro-eslint-parser';
import * as tsParser from '@typescript-eslint/parser';

const RULE = 'better-tailwindcss/no-unknown-classes';

/** Class names a component's <style> blocks define, e.g. `.line-link:hover` → `line-link`. */
export function ownClasses(source) {
  const names = new Set();
  for (const [, css] of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, name] of code.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) names.add(name);
  }
  return [...names].sort();
}

const escape = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One config entry per component that styles its own classes. */
const perComponent = globSync('src/**/*.astro')
  .map((file) => ({ file, names: ownClasses(readFileSync(file, 'utf8')) }))
  .filter(({ names }) => names.length > 0)
  .map(({ file, names }) => ({
    files: [file],
    rules: { [RULE]: ['error', { ignore: names.map((n) => `^${escape(n)}$`) }] },
  }));

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    files: ['src/**/*.astro'],
    languageOptions: {
      parser: astroParser,
      parserOptions: { parser: tsParser, extraFileExtensions: ['.astro'] },
    },
  },
  {
    files: ['src/**/*.ts'],
    languageOptions: { parser: tsParser },
  },
  {
    files: ['src/**/*.{astro,ts}'],
    plugins: { 'better-tailwindcss': betterTailwind },
    settings: { 'better-tailwindcss': { entryPoint: 'src/styles/theme.css' } },
    rules: { [RULE]: 'error' },
  },
  ...perComponent,
];
