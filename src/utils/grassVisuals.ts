/**
 * Clean Offline Field-Guide Card Placeholder Generator
 *
 * Used strictly as a neutral, non-diagrammatic field card when a species' live
 * photograph has not yet loaded or while offline without a downloaded photo pack.
 * Never renders herbarium sheets, pressed specimens, vintage plates, or diagrams.
 */

import { InflorescenceLook } from '../types';

export function generateBotanicalSvg(
  _look: InflorescenceLook,
  marathiName: string,
  scientificName: string,
  _colorTone: string = '#1B5E20'
): string {
  const shortMarathi = (marathiName.split(' ')[0] || marathiName)
    .replace(/[<>&"']/g, '');
  const safeSci = String(scientificName || '').replace(/[<>&"']/g, '');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
    <defs>
      <linearGradient id="fieldBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#143D29"/>
        <stop offset="100%" stop-color="#0D261A"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#fieldBg)"/>
    <rect x="14" y="14" width="292" height="212" rx="14" fill="none" stroke="#34D399" stroke-width="1" stroke-opacity="0.28"/>
    <g text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Mukta', 'Noto Sans Devanagari', sans-serif">
      <text x="160" y="106" font-size="18" font-weight="700" fill="#ECFDF5">${shortMarathi}</text>
      <text x="160" y="130" font-size="13" font-style="italic" fill="#A7F3D0">${safeSci}</text>
      <text x="160" y="164" font-size="10" font-weight="600" fill="#6EE7B7" letter-spacing="0.8">PENCH FIELD GUIDE • LIVE PHOTO PENDING</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
