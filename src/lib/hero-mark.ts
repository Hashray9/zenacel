// The hero's logo drawing (DESIGN.md §6 "Hero logo drawing"): the Zenacel
// mark as points and lines, in mark coordinates, plus the seeded background
// stars. Pure data and functions: Hero.astro renders them to SVG at build
// time, CSS animates them (timings live in src/styles/theme.css), and the
// unit tests check them. No clock, no Math.random: the stars take a seed.

/** The SVG viewBox around the mark (DESIGN.md §6). */
export const VIEW_BOX = { x: -70, y: -70, width: 584, height: 614 } as const;

export type Point = readonly [x: number, y: number];

/** The eight points, in the order they pop in. */
export const VERTICES = {
  apex: [222, 2],
  baseLeft: [2, 472],
  baseRight: [442, 472],
  innerApex: [222, 40],
  innerLeft: [36, 440],
  innerRight: [408, 440],
  crossLeft: [150, 196],
  crossRight: [294, 196],
} as const satisfies Record<string, Point>;

export type VertexName = keyof typeof VERTICES;

/** The six lines, in drawing order. */
export const EDGES: readonly (readonly [from: VertexName, to: VertexName])[] = [
  ['apex', 'baseLeft'],
  ['apex', 'baseRight'],
  ['innerApex', 'innerLeft'],
  ['innerApex', 'innerRight'],
  ['crossLeft', 'baseRight'],
  ['crossRight', 'baseLeft'],
];

/** Vertex dots: 4.5 units radius (DESIGN.md §6 "Style"). */
export const VERTEX_RADIUS = 4.5;

/** The reference page's seed, so the stars sit where they do there. */
export const STAR_SEED = 11;
/** "About 80 tiny dots". */
export const STAR_COUNT = 80;

export interface Edge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Length rounded up: the dash that draws the line covers it fully. */
  length: number;
}

export interface Star {
  x: number;
  y: number;
  /** 0.4 to 1.5 */
  r: number;
  /** 0.12 to 0.52 */
  opacity: number;
  /** Half of them twinkle. */
  twinkle: boolean;
  /** 0 to 1: share of the twinkle spread (theme) before this star starts. */
  delay: number;
}

export function edges(): Edge[] {
  return EDGES.map(([from, to]) => {
    const [x1, y1] = VERTICES[from];
    const [x2, y2] = VERTICES[to];
    return { x1, y1, x2, y2, length: Math.ceil(Math.hypot(x2 - x1, y2 - y1)) };
  });
}

/**
 * Park–Miller "minimal standard" generator, as on the reference page.
 * Returns numbers in (0, 1); the same seed always gives the same sequence.
 */
export function seededRandom(seed: number): () => number {
  let state = Math.floor(Math.abs(seed)) % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** The background stars, drawn in the same order as the reference page. */
export function stars(seed: number = STAR_SEED, count: number = STAR_COUNT): Star[] {
  const rand = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const twinkle = rand() < 0.5;
    const x = round(rand() * VIEW_BOX.width + VIEW_BOX.x, 1);
    const y = round(rand() * VIEW_BOX.height + VIEW_BOX.y, 1);
    const r = round(rand() * 1.1 + 0.4, 2);
    const opacity = round(rand() * 0.4 + 0.12, 2);
    const delay = round(rand(), 2);
    return { x, y, r, opacity, twinkle, delay };
  });
}

/** `-70 -70 584 614` */
export const viewBoxAttribute = `${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.width} ${VIEW_BOX.height}`;
