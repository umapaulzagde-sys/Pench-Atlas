/**
 * Botanical Herbarium Specimen Asset Generator
 * Creates classical botanical herbarium plate vouchers (vintage herbarium sheet styling)
 * for offline fallback when no photograph is available.
 * NEVER generates cartoonish animated illustrations.
 */

import { InflorescenceLook } from '../types';

/**
 * Generate a dignified botanical herbarium specimen voucher as an inline SVG Data URL
 * Designed like a classical herbarium plate on off-white museum parchment.
 */
export function generateBotanicalSvg(
  look: InflorescenceLook,
  marathiName: string,
  scientificName: string,
  _colorTone: string = '#1B5E20'
): string {
  const shortMarathi = marathiName.split(' ')[0] || marathiName;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
    <defs>
      <linearGradient id="parchment" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FAF8F0"/>
        <stop offset="100%" stop-color="#F2EDE0"/>
      </linearGradient>
    </defs>
    <!-- Herbarium Museum Voucher Sheet Background -->
    <rect width="100%" height="100%" fill="url(#parchment)"/>
    <rect x="8" y="8" width="304" height="224" rx="8" fill="none" stroke="#2E7D32" stroke-width="1.5" stroke-opacity="0.35"/>
    <rect x="12" y="12" width="296" height="216" rx="6" fill="none" stroke="#1B5E20" stroke-width="0.8" stroke-dasharray="3,3" stroke-opacity="0.25"/>

    <!-- Botanical Herbarium Specimen Monogram -->
    <g transform="translate(160, 80)" text-anchor="middle">
      <circle cx="0" cy="0" r="32" fill="#E8F5E9" stroke="#2E7D32" stroke-width="1.5" stroke-opacity="0.6"/>
      <text y="10" font-size="30">🌾</text>
    </g>

    <!-- Herbarium Plate Typography -->
    <g text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Mukta', 'Noto Sans Devanagari', sans-serif">
      <text x="160" y="145" font-size="16" font-weight="bold" fill="#1B5E20">${shortMarathi}</text>
      <text x="160" y="165" font-size="12" font-style="italic" font-family="'Times New Roman', serif" fill="#2E7D32">${scientificName}</text>
      <text x="160" y="185" font-size="10" font-weight="600" fill="#616161" letter-spacing="1">POACEAE (GRAMINEAE) • BOTANICAL RECORD</text>
      <text x="160" y="205" font-size="9" fill="#8D6E63">महाराष्ट्र वन विभाग • कुरण प्रजाती नोंद</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
