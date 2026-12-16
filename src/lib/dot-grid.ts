// The hero background's logic (DESIGN.md §6 "Hero background"), without the
// browser: reading the theme, placing and moving the travelling lines.
// src/scripts/dot-grid.ts draws with it; tests/unit/dot-grid.test.mjs checks
// it. Randomness is passed in (CLAUDE.md rule 8).

export type Random = () => number;

/** Every value comes from the theme's `--grid-*` and `--color-ink` variables. */
export interface GridTheme {
  /** Colour of the dots and lines (the theme's ink). */
  ink: string;
  /** Distance between dots, CSS px. */
  step: number;
  /** Dot size, CSS px. */
  dot: number;
  dotAlpha: number;
  /** Opacity at the head of a travelling line. */
  lineAlpha: number;
  lineMin: number;
  lineMax: number;
  /** CSS px per 1/60 s. */
  speedMin: number;
  speedMax: number;
  lines: number;
}

/** A travelling line on one grid row (horizontal) or column. New lines are always on a row. */
export interface Signal {
  horizontal: boolean;
  /** Its row's y (horizontal) or column's x, on a grid line. */
  offset: number;
  /** Where its bright end is along the row or column. */
  head: number;
  speed: number;
  length: number;
}

export const GRID_VARIABLES = {
  ink: '--color-ink',
  step: '--grid-step',
  dot: '--grid-dot',
  dotAlpha: '--grid-dot-alpha',
  lineAlpha: '--grid-line-alpha',
  lineMin: '--grid-line-min',
  lineMax: '--grid-line-max',
  speedMin: '--grid-speed-min',
  speedMax: '--grid-speed-max',
  lines: '--grid-lines',
} as const;

/**
 * Reads the theme through `read` (in the browser: getComputedStyle on the
 * root). Returns null when a value is missing or not a number, so a broken
 * theme leaves the hero without a grid instead of drawing nonsense.
 */
export function readGridTheme(read: (variable: string) => string): GridTheme | null {
  const ink = read(GRID_VARIABLES.ink).trim();
  if (!ink) return null;
  const numbers: Partial<Record<Exclude<keyof GridTheme, 'ink'>, number>> = {};
  for (const [key, variable] of Object.entries(GRID_VARIABLES)) {
    if (key === 'ink') continue;
    const value = Number.parseFloat(read(variable));
    if (!Number.isFinite(value) || value < 0) return null;
    numbers[key as Exclude<keyof GridTheme, 'ink'>] = value;
  }
  const t = numbers as Record<Exclude<keyof GridTheme, 'ink'>, number>;
  if (t.step <= 0 || t.lineMax < t.lineMin || t.speedMax < t.speedMin) return null;
  return { ink, ...t, lines: Math.floor(t.lines) };
}

/**
 * The ink colour with an opacity, as 8-digit hex (`#rrggbbaa`), for canvas
 * gradients. Only hex inks (3 or 6 digits) are understood; anything else
 * gives null and the lines are drawn without the fade.
 */
export function withAlpha(colour: string, alpha: number): string | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour.trim());
  if (!match) return null;
  const digits = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1];
  const byte = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return `#${digits.toLowerCase()}${byte.toString(16).padStart(2, '0')}`;
}

/** Positions of grid lines across `size`: step, 2·step, … below size. */
export function gridPositions(size: number, step: number): number[] {
  const out: number[] = [];
  for (let p = step; p < size; p += step) out.push(p);
  return out;
}

/**
 * A new line on a random grid row, its bright end at the left edge. Lines
 * only travel left to right (owner, 2026-12-16): none move down a column.
 */
export function spawnSignal(rand: Random, width: number, height: number, t: GridTheme): Signal {
  const horizontal = true;
  const positions = gridPositions(height, t.step);
  const pick = Math.min(positions.length - 1, Math.floor(rand() * positions.length));
  const offset = positions.length > 0 ? positions[pick] : t.step;
  const speed = t.speedMin + rand() * (t.speedMax - t.speedMin);
  const length = t.lineMin + rand() * (t.lineMax - t.lineMin);
  return { horizontal, offset, head: 0, speed, length };
}

/**
 * Moves a line forward by `frames` (elapsed time in 1/60 s, so the speed is
 * the same on 60 Hz and 120 Hz screens). Returns true once its faint end has
 * left the canvas and it should respawn.
 */
export function advance(s: Signal, frames: number, width: number, height: number): boolean {
  s.head += s.speed * frames;
  return s.head - s.length > (s.horizontal ? width : height);
}

/** Elapsed 1/60 s frames between two timestamps (ms), capped so a pause never makes lines jump. */
export function framesBetween(previous: number | null, now: number): number {
  if (previous === null) return 1;
  return Math.min(3, Math.max(0, (now - previous) / (1000 / 60)));
}
