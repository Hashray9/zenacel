// Guarantee (T-03): the shipped CSS holds no Tailwind arbitrary-value class
// (`py-[130px]`, `text-[#fff]`). Tailwind reads class names only from src/;
// if it ever reads tests/ or docs/ again, their deliberately bad examples
// would ship as real CSS. Reads dist/client. Append-only: never weaken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function files(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, keep);
    return keep.test(entry.name) ? [path] : [];
  });
}

test('no arbitrary-value class in the built CSS', () => {
  const sheets = files('dist/client', /\.css$/);
  assert.ok(sheets.length > 0, 'no built CSS: run npm run build first');
  const found = sheets.flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/\.[\w-]*\\\[[^{]*\{/g)].map((m) => m[0]),
  );
  assert.deepEqual(found, [], `Arbitrary-value classes shipped:\n${found.join('\n')}`);
});

test('Tailwind reads class names from src/ only', () => {
  const theme = readFileSync('src/styles/theme.css', 'utf8');
  assert.match(theme, /@import ['"]tailwindcss['"] source\(none\);/);
  assert.match(theme, /@source ['"]\.\.\/['"];/);
});
