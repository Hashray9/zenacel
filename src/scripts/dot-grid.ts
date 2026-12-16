// The hero background (DESIGN.md §6 "Hero background", §10): a dot grid on a
// canvas with six short lines gliding left to right along its rows.
// - Every size, opacity and colour comes from the theme (`--grid-*`, `--color-ink`).
// - It only runs while the hero is on screen and the tab is visible; it then
//   marks the hero with `data-paused`, which also pauses the logo's twinkling stars.
// - Reduced motion: the grid is drawn once, still, and redrawn on resize.
// - No JavaScript or no canvas: the hero simply has no grid.
import {
  advance,
  framesBetween,
  gridPositions,
  readGridTheme,
  spawnSignal,
  withAlpha,
  type GridTheme,
  type Random,
  type Signal,
} from '../lib/dot-grid';

export function startDotGrid(
  canvas: HTMLCanvasElement,
  hero: HTMLElement,
  rand: Random = Math.random,
): void {
  const context = canvas.getContext('2d');
  const rootStyle = getComputedStyle(document.documentElement);
  const theme = readGridTheme((name) => rootStyle.getPropertyValue(name));
  if (!context || !theme) return;
  const ctx: CanvasRenderingContext2D = context;
  const t: GridTheme = theme;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lineHead = withAlpha(t.ink, t.lineAlpha);
  const lineTail = withAlpha(t.ink, 0);

  let width = 0;
  let height = 0;
  let onScreen = true;
  let signals: Signal[] = [];
  let frame = 0;
  let previous: number | null = null;

  function resize(): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function drawDots(): void {
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = t.dotAlpha;
    ctx.fillStyle = t.ink;
    const half = t.dot / 2;
    const columns = gridPositions(width, t.step);
    for (const y of gridPositions(height, t.step)) {
      for (const x of columns) ctx.fillRect(x - half, y - half, t.dot, t.dot);
    }
    ctx.globalAlpha = 1;
  }

  function drawSignal(s: Signal): void {
    const tail = s.head - s.length;
    // Half a pixel off the grid line, so a 1px line stays sharp.
    const across = s.offset + 0.5;
    const [x1, y1, x2, y2] = s.horizontal
      ? [tail, across, s.head, across]
      : [across, tail, across, s.head];
    if (lineHead && lineTail) {
      const fade = ctx.createLinearGradient(x1, y1, x2, y2);
      fade.addColorStop(0, lineTail);
      fade.addColorStop(1, lineHead);
      ctx.strokeStyle = fade;
    } else {
      // An ink colour that is not hex: same line, without the fade.
      ctx.globalAlpha = t.lineAlpha;
      ctx.strokeStyle = t.ink;
    }
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function tick(now: number): void {
    frame = 0;
    const frames = framesBetween(previous, now);
    previous = now;
    drawDots();
    while (signals.length < t.lines) signals.push(spawnSignal(rand, width, height, t));
    signals = signals.map((s) =>
      advance(s, frames, width, height) ? spawnSignal(rand, width, height, t) : s,
    );
    for (const s of signals) drawSignal(s);
    frame = requestAnimationFrame(tick);
  }

  function update(): void {
    const running = onScreen && !document.hidden && !motion.matches;
    hero.toggleAttribute('data-paused', !running);
    if (running && frame === 0) {
      previous = null;
      frame = requestAnimationFrame(tick);
    } else if (!running && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (motion.matches) {
      signals = [];
      drawDots();
    }
  }

  new ResizeObserver(() => {
    resize();
    if (frame === 0) drawDots(); // paused or still: keep the grid filling the hero
  }).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      update();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);

  resize();
  update();
}
