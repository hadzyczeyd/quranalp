// Ikonica aplikacije i splash: isti crtež kao app/src/components/Logo.tsx
// (ledena planina, šareni hvatovi za penjanje vode do zastave na vrhu).
// Pokretanje (iz korijena projekta):  node content/icon.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Resvg } from '@resvg/resvg-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'app', 'assets', 'images');

const holds = [
  [300, 772, 38, '#F2B53A'], [404, 676, 34, '#F07A5A'], [346, 584, 31, '#2BB3A3'], [446, 500, 29, '#F2B53A'], [410, 416, 26, '#F07A5A'],
];
const defs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BB8EE"/><stop offset="0.6" stop-color="#2470BC"/><stop offset="1" stop-color="#163F7A"/></linearGradient>
  <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4F2FC"/><stop offset="1" stop-color="#B4D7F1"/></linearGradient>
</defs>`;
const stars = `<g opacity="0.55" fill="#fff"><circle cx="190" cy="230" r="7"/><circle cx="820" cy="300" r="6"/><circle cx="760" cy="170" r="4"/><circle cx="260" cy="420" r="4"/></g>`;
const mark = (mono = false) => mono
  ? `<path d="M120,860 L512,190 L904,860 Z" fill="#fff"/>
     ${holds.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join('')}
     <line x1="514" y1="196" x2="514" y2="96" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M518,104 L602,130 L518,156 Z" fill="#fff"/>`
  : `<path d="M600,860 L782,500 L974,860 Z" fill="#3E86C9"/>
     <path d="M782,500 L830,592 L800,582 L780,612 L758,584 L736,592 Z" fill="#DCEEFB"/>
     <path d="M120,860 L512,190 L904,860 Z" fill="url(#ice)"/>
     <path d="M512,190 L904,860 L650,860 L566,520 Z" fill="#8FC0E6"/>
     <path d="M512,190 L606,351 L566,334 L528,378 L486,334 L418,351 Z" fill="#FFFFFF"/>
     ${holds.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y + 6}" r="${r}" fill="rgba(15,34,54,0.18)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="rgba(255,255,255,0.55)"/>`).join('')}
     <line x1="514" y1="196" x2="514" y2="96" stroke="#0F2236" stroke-width="12" stroke-linecap="round"/>
     <path d="M518,104 L602,130 L518,156 Z" fill="#F2B53A"/>
     <path d="M70,860 Q512,812 954,860 Q512,900 70,860 Z" fill="#FFFFFF" opacity="0.9"/>`;

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${body}</svg>`;
// adaptivna ikonica: znak mora stati u sigurnu zonu (~66% sredine), pa se umanjuje oko centra
const centered = (body, k) => `<g transform="translate(512 512) scale(${k}) translate(-512 -478)">${body}</g>`;

function png(svgText, size, file) {
  const r = new Resvg(svgText, { fitTo: { mode: 'width', value: size } });
  fs.writeFileSync(path.join(OUT, file), r.render().asPng());
  console.log(`  ${file} ${size}px`);
}

// iOS/web ikonica: puni kvadrat (sistem sam zaobli uglove)
png(svg(`<rect width="1024" height="1024" fill="url(#bg)"/>${stars}${centered(mark(), 0.92)}`), 1024, 'icon.png');
// Android adaptivna: pozadina + znak + monohromatska
png(svg(`<rect width="1024" height="1024" fill="url(#bg)"/>${stars}`), 512, 'android-icon-background.png');
png(svg(centered(mark(), 0.6)), 512, 'android-icon-foreground.png');
png(svg(centered(mark(true), 0.6)), 432, 'android-icon-monochrome.png');
// splash: zaobljena ikonica na svijetloj pozadini
png(svg(`<rect width="1024" height="1024" rx="230" fill="url(#bg)"/>${stars}${centered(mark(), 0.92)}`), 512, 'splash-icon.png');
png(svg(`<rect width="1024" height="1024" rx="200" fill="url(#bg)"/>${centered(mark(), 0.95)}`), 48, 'favicon.png');
png(svg(`<rect width="1024" height="1024" rx="230" fill="url(#bg)"/>${stars}${centered(mark(), 0.92)}`), 512, 'logo-preview.png');
