// Makes the site's icons and share image (DESIGN.md §8, T-09) into public/:
//   favicon.svg          the logo mark, ink on bg, square
//   favicon-32.png       browser tab
//   apple-touch-icon.png 180 x 180, iPhone home screen
//   icon-512.png         512 x 512, Android home screen (site.webmanifest)
//   og-image.png         1200 x 630 share image: hero statement left,
//                        finished logo drawing right
//   site.webmanifest     name, icons, colours
// Every input comes from the project: colours and stroke from
// src/styles/theme.css, the mark from src/assets/logo/mark.svg, the drawing
// from src/lib/hero-mark.ts, words from src/content/site.ts, the font from
// @fontsource/inter. PNGs are drawn by Chromium through Playwright.
//
// Run after changing any of those: `npm run images`, then commit public/
// and design/images.lock.json. tests/guarantees/search-sharing.test.mjs
// fails when the committed files no longer match their inputs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { site } from '../src/content/site.ts';
import { VERTICES, VERTEX_RADIUS, edges, stars, viewBoxAttribute } from '../src/lib/hero-mark.ts';
import { shareImageFile } from '../src/lib/share-image.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => readFileSync(`${root}${file}`, 'utf8');

/** A custom property's value from the theme, e.g. `--color-bg` → `#0a0a0a`. */
export function themeValue(name) {
  const match = read('src/styles/theme.css').match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`theme.css has no ${name}`);
  return match[1].trim();
}

/** The mark's viewBox and paths, from the logo file the header uses. */
function markParts() {
  const svg = read('src/assets/logo/mark.svg');
  const [x, y, w, h] = svg
    .match(/viewBox="([^"]+)"/)[1]
    .split(/\s+/)
    .map(Number);
  const group = svg.match(/<g([^>]*)>([\s\S]*?)<\/g>/);
  const strokeWidth = Number(group[1].match(/stroke-width="([^"]+)"/)[1]);
  const miter = group[1].match(/stroke-miterlimit="([^"]+)"/)?.[1] ?? '4';
  return { x, y, w, h, strokeWidth, miter, paths: group[2] };
}

/** Everything the images are made from; saved in design/images.lock.json. */
export function imageInputs() {
  const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
  return {
    bg: themeValue('--color-bg'),
    ink: themeValue('--color-ink'),
    strokeLogo: themeValue('--stroke-logo'),
    name: site.name,
    statement: site.hero.statement,
    mark: hash(read('src/assets/logo/mark.svg')),
    drawing: hash(JSON.stringify({ VERTICES, VERTEX_RADIUS, edges: edges(), stars: stars() })),
    shareImage: shareImageFile,
  };
}

/** The favicon: the mark in ink on a bg square (corners square, §2). */
export function faviconSvg() {
  const { bg, ink } = imageInputs();
  const m = markParts();
  const size = 512;
  const scale = (size * 0.72) / m.h;
  const tx = (size - m.w * scale) / 2 - m.x * scale;
  const ty = (size - m.h * scale) / 2 - m.y * scale;
  const r = (n) => Number(n.toFixed(2));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" fill="${bg}"/>` +
    `<g transform="translate(${r(tx)} ${r(ty)}) scale(${r(scale)})" fill="none" stroke="${ink}" ` +
    `stroke-width="${m.strokeWidth}" stroke-miterlimit="${m.miter}">${m.paths}</g></svg>\n`
  );
}

/** The web app manifest (home-screen name, icons, colours). */
export function manifest() {
  const { bg, name } = imageInputs();
  return `${JSON.stringify(
    {
      name,
      short_name: name,
      start_url: '/',
      display: 'browser',
      background_color: bg,
      theme_color: bg,
      icons: [
        { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`;
}

/** The finished logo drawing as on the hero (stars, six lines, eight dots). */
function drawingSvg(ink, stroke) {
  const starDots = stars()
    .map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" opacity="${s.opacity}"/>`)
    .join('');
  const lines = edges()
    .map((e) => `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}"/>`)
    .join('');
  const dots = Object.values(VERTICES)
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${VERTEX_RADIUS}"/>`)
    .join('');
  return (
    `<svg viewBox="${viewBoxAttribute}" xmlns="http://www.w3.org/2000/svg">` +
    `<g fill="${ink}">${starDots}</g>` +
    `<g stroke="${ink}" stroke-width="${stroke}" fill="none">${lines}</g>` +
    `<g fill="${ink}">${dots}</g></svg>`
  );
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The share image page: 1200 x 630, statement left, drawing right (§8). */
function shareImageHtml() {
  const { bg, ink, strokeLogo, statement, shareImage } = imageInputs();
  const font = readFileSync(
    `${root}node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2`,
  ).toString('base64');
  // The hero draws 1.1 units at 460 px wide; a share preview is often shown
  // at half size, so the image doubles the line to stay visible there.
  const stroke = parseFloat(strokeLogo) * 2;
  return `<!doctype html><html><head><style>
    @font-face { font-family: Inter; font-weight: 500; src: url(data:font/woff2;base64,${font}) format('woff2'); }
    html, body { margin: 0; width: ${shareImage.width}px; height: ${shareImage.height}px; background: ${bg}; }
    body { display: grid; grid-template-columns: 1fr 470px; align-items: center; gap: 40px;
           padding: 0 80px; box-sizing: border-box; -webkit-font-smoothing: antialiased; }
    h1 { margin: 0; color: ${ink}; font: 500 80px/1.06 Inter, sans-serif; letter-spacing: -0.035em;
         text-wrap: balance; }
    svg { display: block; width: 470px; height: auto; }
  </style></head><body><h1>${escapeHtml(statement)}</h1>${drawingSvg(ink, stroke)}</body></html>`;
}

async function main() {
  const { chromium } = await import('@playwright/test');
  const sessionChromium = '/opt/pw-browsers/chromium';
  const { existsSync } = await import('node:fs');
  const browser = await chromium.launch(
    existsSync(sessionChromium) ? { executablePath: sessionChromium } : {},
  );
  const page = await browser.newPage();
  mkdirSync(`${root}public`, { recursive: true });

  const favicon = faviconSvg();
  writeFileSync(`${root}public/favicon.svg`, favicon);
  for (const [file, size] of [
    ['favicon-32.png', 32],
    ['apple-touch-icon.png', 180],
    ['icon-512.png', 512],
  ]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${favicon}`,
    );
    await page.screenshot({ path: `${root}public/${file}` });
  }

  const { width, height } = shareImageFile;
  await page.setViewportSize({ width, height });
  await page.setContent(shareImageHtml());
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}public${shareImageFile.path}` });
  await browser.close();

  writeFileSync(`${root}public/site.webmanifest`, manifest());
  writeFileSync(`${root}design/images.lock.json`, `${JSON.stringify(imageInputs(), null, 2)}\n`);
  console.log('Wrote public/ icons, share image and manifest; design/images.lock.json');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
