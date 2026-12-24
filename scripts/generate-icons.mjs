// Renders the launcher icon, adaptive icon layers and splash image from the
// brand geometry in src/constants/brand-mark.ts.
// Run with: node scripts/generate-icons.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { BRAND_COLORS as C, MARK, TILE } from '../src/constants/brand-mark.ts';

const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js');

const OUT = new URL('../assets/images/', import.meta.url);
const SIZE = 1024;
/** Android adaptive icons only guarantee a circle of 66/108 of the canvas; keep the mark inside it. */
const ADAPTIVE_MARK = 0.7;

const { translate, scale, origin } = MARK.flameTransform;
const flameGroup = `translate(${translate.join(' ')}) scale(${scale}) translate(${origin.join(' ')})`;

const defs = `
  <linearGradient id="ring" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="${C.green}"/><stop offset="1" stop-color="${C.lime}"/>
  </linearGradient>
  <radialGradient id="glow">
    <stop offset="0" stop-color="${C.glow}" stop-opacity="0.35"/><stop offset="1" stop-color="#FF5A1F" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.flameRed}"/><stop offset="0.55" stop-color="${C.flameOrange}"/><stop offset="1" stop-color="${C.flameAmber}"/>
  </linearGradient>
  <radialGradient id="core" cx="0.5" cy="0.75" r="0.6">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.45" stop-color="#FFF08A"/><stop offset="1" stop-color="#FFC21F"/>
  </radialGradient>
  <filter id="shine" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="0" stdDeviation="1.8" flood-color="#FF8C1A" flood-opacity="0.6"/>
  </filter>
  <radialGradient id="tile" gradientUnits="userSpaceOnUse" cx="${0.3 * SIZE}" cy="${0.2 * SIZE}" r="${Math.hypot(0.7, 0.8) * SIZE}">
    <stop offset="0" stop-color="${C.tileHighlight}"/><stop offset="0.75" stop-color="${C.ink}"/>
  </radialGradient>
  <mask id="monoCore" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
    <rect width="200" height="200" fill="#fff"/>
    <g transform="${flameGroup}"><path d="${MARK.monoCore}" fill="#000"/></g>
  </mask>`;

const colourMark = `
  <path d="${MARK.ring}" fill="none" stroke="url(#ring)" stroke-width="${MARK.ringWidth}" stroke-linecap="round"/>
  <circle cx="${MARK.glow.cx}" cy="${MARK.glow.cy}" r="${MARK.glow.r}" fill="url(#glow)"/>
  <g transform="${flameGroup}"><g filter="url(#shine)">
    <path d="${MARK.flameOuter}" fill="url(#flame)"/>
    <path d="${MARK.flameMiddle}" fill="${C.flameMiddle}"/>
    <path d="${MARK.flameCore}" fill="url(#core)"/>
    ${MARK.sparks.map((s) => `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.fill}"/>`).join('')}
  </g></g>`;

const monoMark = `
  <g mask="url(#monoCore)">
    <path d="${MARK.ring}" fill="none" stroke="#fff" stroke-width="${MARK.ringWidth}" stroke-linecap="round"/>
    <g transform="${flameGroup}"><path d="${MARK.monoFlame}" fill="#fff"/></g>
  </g>`;

/** Places a 200-unit mark centred on the canvas at `fraction` of its width. */
function placed(mark, fraction) {
  const px = fraction * SIZE;
  const offset = (SIZE - px) / 2;
  return `<g transform="translate(${offset} ${offset}) scale(${px / MARK.viewBox})">${mark}</g>`;
}

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><defs>${defs}</defs>${body}</svg>`;
const tileBackground = `<rect width="${SIZE}" height="${SIZE}" fill="url(#tile)"/>`;

const assets = {
  // Full-bleed legacy icon: dark tile with the mark at the design's 76% size.
  'icon.png': svg(tileBackground + placed(colourMark, TILE.markScale)),
  'android-icon-background.png': svg(tileBackground),
  'android-icon-foreground.png': svg(placed(colourMark, ADAPTIVE_MARK)),
  'android-icon-monochrome.png': svg(placed(monoMark, ADAPTIVE_MARK)),
  // Transparent on purpose: the native splash is a plain dark screen and the
  // animated intro (src/components/brand/AnimatedSplash.tsx) draws the logo.
  'splash-icon.png': svg(''),
};

for (const [name, source] of Object.entries(assets)) {
  const png = new Resvg(source, { fitTo: { mode: 'width', value: SIZE } }).render().asPng();
  writeFileSync(new URL(name, OUT), png);
  console.log(`wrote assets/images/${name} (${png.length} bytes)`);
}
