// project.config.mjs: THE ONE FILE TO ADAPT PER PROJECT.
// Every other script in scripts/ is the same in every project and reads its
// project-specific settings from here. This file is protected (scripts/), so
// after the first set-up only an owner-approved PR changes it.

export default {
  /** Shown at the top of the session-start status. */
  name: 'Zenacel',

  /**
   * The stack's own checks, added to `npm test` after the knowledge and safety
   * checks. `heavy: true` steps are skipped for docs-only changes (cheap CI).
   * Fill these in once the tech stack is agreed (build-plan task T-01).
   * Examples:
   *   { name: 'Types', cmd: 'npx', args: ['tsc', '--noEmit'], heavy: true },
   *   { name: 'Lint', cmd: 'npx', args: ['eslint', '.'], heavy: true },
   *   { name: 'Unit tests', cmd: 'npx', args: ['vitest', 'run'], heavy: true },
   *   { name: 'Build', cmd: 'npm', args: ['run', 'build'], heavy: true },
   *   { name: 'Python tests', cmd: 'uv', args: ['run', 'pytest', '-q'], heavy: true },
   *   { name: 'Web app checks', cmd: 'npm', args: ['--prefix', 'web', 'run', 'check'], heavy: true },
   */
  stackSteps: [
    { name: 'Astro check (types)', cmd: 'npx', args: ['astro', 'check'], heavy: true },
    { name: 'Prettier (format)', cmd: 'npm', args: ['run', 'format:check'], heavy: true },
    { name: 'Stylelint (theme values)', cmd: 'npm', args: ['run', 'lint:css'], heavy: true },
    // P-0001: a class that produces no CSS (typo, removed default, leftover)
    { name: 'Unknown classes (ESLint)', cmd: 'npm', args: ['run', 'lint:classes'], heavy: true },
    { name: 'Astro build', cmd: 'npm', args: ['run', 'build'], heavy: true },
    // after the build: some guarantees read dist/client
    { name: 'Site guarantees', cmd: 'npm', args: ['run', 'test:site'], heavy: true },
    // T-08: real browser (Playwright + axe) on the built site, served by Wrangler
    { name: 'Browser checks', cmd: 'npm', args: ['run', 'test:browser'], heavy: true },
  ],

  /** Changes here always go to the owner ("approve PR #N"). */
  protected: [
    /^\.github\//,
    /^\.claude\//,
    /^scripts\//,
    /^docs\/automation\//,
    /^docs\/brain\//,
    /^CLAUDE\.md$/,
    /^AGENTS\.md$/,
    /^package\.json$/,
    /^\.nvmrc$/,
    /^\.gitattributes$/,
    /^\.gitignore$/,
    /^reference\//, // read-only copies of outside projects (D-0005)
    /^tsconfig\.json$/, // TypeScript strict (CLAUDE.md architecture)
    /^wrangler\.jsonc$/, // the live Cloudflare Worker's name and settings
    // add the stack's pins, e.g. /^rust-toolchain\.toml$/, /^\.python-version$/, /^eas\.json$/
  ],

  /** Files that may only grow (the project's guarantee tests, saved failure cases). */
  appendOnly: [
    /^tests\/guarantees(\/|\.)/,
    // e.g. /^engine\/tests\/invariants(\/|\.rs$)/, /(^|\/)proptest-regressions\//
  ],

  /**
   * Build lanes (parallel builders). [] = one builder at a time (the default
   * for a new project). Two lanes, e.g. ['front', 'back']: owner sends
   * "Build next front" / "Build next back"; joint tasks run alone with plain
   * "Build next". Rules: docs/automation/LANES.md.
   */
  lanes: [],

  /** Join notes between lanes (used only when lanes are on). */
  joins: {
    /** Where the asking lane may put `STAND-IN J-NNNN` fakes. */
    standInDirs: ['src'],
    /** The file that lists what one lane offers the other (an API contract, a bridge), or null. */
    contractFile: null,
    /** How a name is declared in that file; NAME is replaced by the name. */
    contractPattern: '\\b(?:fn|function|def|func|const|let|async function)\\s+NAME\\b',
  },

  /**
   * Architecture rules checked by `npm test` (scripts/check-rules.mjs). Each rule:
   *   name, message, files (regex on the repo path), except (regex, optional),
   *   and either forbid (regex per line) or words (whole words, camelCase and
   *   snake_case split, case-insensitive).
   * Examples:
   *   { name: 'core-knows-no-business', files: /^core\//, words: ['invoice', 'customer'],
   *     message: 'business words belong in the app layer, not in core/' },
   *   { name: 'deterministic-core', files: /^core\/.*\.ts$/, except: /^core\/platform\//,
   *     forbid: /Date\.now\(|new Date\(\)|Math\.random\(/,
   *     message: 'take the clock and randomness as parameters; only core/platform/ reads the real ones' },
   */
  rules: [
    {
      name: 'no-ui-framework-or-animation-library',
      files: /^src\//,
      forbid: /from\s+['"](react|react-dom|preact|vue|svelte|solid-js|gsap|lenis|motion|framer-motion)(\/[^'"]*)?['"]/,
      message: 'no UI framework or animation library (D-0003): use .astro components, CSS and small scripts',
    },
    {
      name: 'no-hard-coded-colours',
      files: /^src\/.*\.(astro|ts|js|mjs|css)$/,
      except: /^src\/styles\/theme\.css$/,
      forbid: /#[0-9a-fA-F]{3,8}\b(?![-\w])|\brgba?\(|\bhsla?\(/,
      message: 'colours live only in src/styles/theme.css; use a theme token (scripts read CSS variables)',
    },
    {
      name: 'no-tailwind-arbitrary-values',
      files: /^src\/.*\.(astro|ts|js|mjs|html)$/,
      forbid: /(^|[\s"'`])!?[a-z][a-z0-9:-]*-\[[^\]]+\]/,
      message: 'no Tailwind arbitrary values like py-[130px]; add a token to src/styles/theme.css instead',
    },
  ],

  /**
   * Data safety (scripts/check-safety.mjs). Presets: 'email', 'phone' (international,
   * with a leading +), 'secrets' (API keys, tokens, private keys), 'india-mobile',
   * 'india-ids' (GSTIN, PAN). Allowed fake values: scripts/safety-allowlist.json.
   */
  safety: { presets: ['email', 'phone', 'secrets', 'india-mobile', 'india-ids'] },

  /** Green CI runs main needs before the gate merges anything (the merge switch). */
  mergeSwitchRuns: 3,
};
