// Stylelint: CSS outside the theme uses theme variables only (CLAUDE.md
// rule 1, DESIGN.md §2). Checks `.css` files and the <style> blocks of
// `.astro` components. src/styles/theme.css is where raw values live.

/** Units that mean a raw size or time: use a theme variable instead. */
const rawUnits = [
  'px',
  'rem',
  'em',
  'ex',
  'ch',
  'vw',
  'vh',
  'vmin',
  'vmax',
  'svh',
  'svw',
  'dvh',
  'dvw',
  'lvh',
  'lvw',
  'cqw',
  'cqh',
  'pt',
  'pc',
  'cm',
  'mm',
  'in',
  'q',
  's',
  'ms',
  'deg',
  'turn',
  'rad',
];

/** @type {import('stylelint').Config} */
export default {
  allowEmptyInput: true,
  rules: {
    // §2: black and white only, all from the theme
    'color-no-hex': [
      true,
      { message: 'No hex colours outside src/styles/theme.css: use var(--color-…)' },
    ],
    'color-named': ['never', { message: 'No named colours: use var(--color-…) from the theme' }],
    'function-disallowed-list': [
      [
        'rgb',
        'rgba',
        'hsl',
        'hsla',
        'hwb',
        'lab',
        'lch',
        'oklab',
        'oklch',
        'color',
        'color-mix',
        'linear-gradient',
        'radial-gradient',
        'conic-gradient',
        'repeating-linear-gradient',
        'repeating-radial-gradient',
        'repeating-conic-gradient',
      ],
      { message: 'No colour functions or gradients outside the theme (DESIGN.md §2)' },
    ],
    // §3–§5: sizes, spacing and timings come from theme variables
    'unit-disallowed-list': [
      rawUnits,
      {
        message:
          'No raw sizes or times outside the theme: use var(--spacing-…), var(--text-…) etc.',
      },
    ],
    'declaration-property-value-disallowed-list': [
      {
        // §2: sharp corners everywhere
        '/^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/': [
          '/^(?!(0|var\\(--radius-none\\))$).*/',
        ],
        // §2: no shadows or glow
        '/^(box-shadow|text-shadow)$/': ['/^(?!none$).*/'],
        filter: ['/drop-shadow/', '/blur/'],
      },
      { message: 'Corners stay square and nothing has a shadow or glow (DESIGN.md §2)' },
    ],
  },
  overrides: [
    { files: ['**/*.astro'], customSyntax: 'postcss-html' },
    {
      // The theme is the one place raw values are written down.
      files: ['src/styles/theme.css'],
      rules: {
        'color-no-hex': null,
        'function-disallowed-list': null,
        'unit-disallowed-list': null,
      },
    },
  ],
};
