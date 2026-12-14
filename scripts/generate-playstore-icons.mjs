import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const TMP_DIR = path.join(ROOT, '.tmp-icon-gen');
const SCREENSHOTS_DIR = path.join(PUBLIC_DIR, 'screenshots');
const CUSTOM_LOGO_PATH = path.join(PUBLIC_DIR, 'assets/aistudio/Flora-and-Grassland-Pench-Logo_4f76919b.png');

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

if (!fs.existsSync(CUSTOM_LOGO_PATH)) {
  throw new Error(`Custom logo not found at ${CUSTOM_LOGO_PATH}`);
}

const CUSTOM_LOGO_DATA_URI = `data:image/png;base64,${fs.readFileSync(CUSTOM_LOGO_PATH).toString('base64')}`;

/**
 * Renders the user's custom Pench Flora Field Atlas logo cleanly clipped inside a rounded square
 * (trimming the faint light outer corners of the source artwork so it sits seamlessly on dark forest surfaces).
 */
function logoBadgeMarkup({ id, x, y, size, radius = Math.round(size * 0.22) }) {
  const pad = Math.round(size * 0.03);
  const innerSize = size + pad * 2;
  return `
    <defs>
      <clipPath id="${id}">
        <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" ry="${radius}" />
      </clipPath>
    </defs>
    <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#2B5934" />
    <image href="${CUSTOM_LOGO_DATA_URI}" x="${x - pad}" y="${y - pad}" width="${innerSize}" height="${innerSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" />
    <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="none" stroke="#A7F3D0" stroke-opacity="0.35" stroke-width="${Math.max(1.5, Math.round(size * 0.012))}" />
  `;
}

function buildSquareIconSvg({ maskable = false } = {}) {
  // For standard Play Store 512x512 icon: full-bleed forest canvas + prominent crisp custom emblem
  // For Android adaptive maskable icon: keep emblem safely within central ~66% safe zone
  const size = maskable ? 336 : 456;
  const offset = Math.round((512 - size) / 2);
  const radius = maskable ? 74 : 96;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="forestBg" cx="50%" cy="38%" r="72%">
      <stop offset="0%" stop-color="#1A5C3B" />
      <stop offset="58%" stop-color="#0D3824" />
      <stop offset="100%" stop-color="#061D12" />
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="512" height="512" fill="url(#forestBg)" />
  ${logoBadgeMarkup({ id: maskable ? 'maskLogo' : 'stdLogo', x: offset, y: offset, size, radius })}
</svg>`;
}

function buildFeatureGraphicSvg() {
  // Google Play Store Feature Graphic: 1024 x 500 opaque PNG (Independent Educational Study App)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="fgBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061B11" />
      <stop offset="55%" stop-color="#0D3B26" />
      <stop offset="100%" stop-color="#154D32" />
    </linearGradient>
    <radialGradient id="sunGlow" cx="76%" cy="22%" r="55%">
      <stop offset="0%" stop-color="#F8BC1C" stop-opacity="0.24" />
      <stop offset="60%" stop-color="#10B981" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#061B11" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1024" height="500" fill="url(#fgBg)" />
  <rect x="0" y="0" width="1024" height="500" fill="url(#sunGlow)" />
  <rect x="0" y="486" width="1024" height="14" fill="#10B981" />

  ${logoBadgeMarkup({ id: 'fgLogo', x: 64, y: 100, size: 292, radius: 58 })}

  <text x="394" y="156" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="700" fill="#FCD34D" letter-spacing="2.5">INDEPENDENT EDUCATIONAL BOTANICAL STUDY GUIDE</text>
  <text x="394" y="220" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="44" font-weight="700" fill="#FFFFFF">Pench Flora &amp;</text>
  <text x="394" y="274" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="44" font-weight="700" fill="#34D399">Grassland Field Atlas</text>
  <text x="394" y="326" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="400" fill="#D1FAE5">Offline Native Grasses, Forest Trees, Medicinals &amp; Visual ID Keys</text>

  <rect x="394" y="362" width="208" height="40" rx="10" fill="#10B981" />
  <text x="498" y="388" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="700" fill="#042114" text-anchor="middle">100% Offline Study</text>

  <rect x="618" y="362" width="245" height="40" rx="10" fill="#FFFFFF" fill-opacity="0.12" stroke="#34D399" stroke-opacity="0.45" />
  <text x="740" y="388" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="700" fill="#ECFDF5" text-anchor="middle">Marathi · Hindi · English</text>

  <text x="394" y="446" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#A7F3D0">Educational field reference · Not an official government app</text>
</svg>`;
}

function buildMobileScreenshotSvg() {
  // First 540 x 960 narrow Play Store / PWA Richer Install preview (Home Hub)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">
  <defs>
    <linearGradient id="mBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#071E13" />
      <stop offset="50%" stop-color="#0F3A26" />
      <stop offset="100%" stop-color="#082116" />
    </linearGradient>
  </defs>
  <rect width="540" height="960" fill="url(#mBg)" />
  <rect x="0" y="0" width="540" height="72" fill="#061810" />
  ${logoBadgeMarkup({ id: 'mhSmall', x: 20, y: 14, size: 44, radius: 10 })}
  <text x="76" y="44" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Pench Flora &amp; Grassland Field Atlas</text>

  <!-- Central Custom Educational Emblem Showcase -->
  ${logoBadgeMarkup({ id: 'mhMain', x: 162, y: 120, size: 216, radius: 44 })}

  <text x="270" y="390" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="700" fill="#FFFFFF" text-anchor="middle">Botanical Study Field Atlas</text>
  <text x="270" y="422" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="15" fill="#A7F3D0" text-anchor="middle">Native Grasses · Forest Trees · Medicinals · Legumes</text>

  <!-- Feature Cards -->
  <rect x="34" y="468" width="226" height="128" rx="18" fill="#10B981" fill-opacity="0.18" stroke="#34D399" stroke-opacity="0.45" />
  <text x="54" y="512" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Native Grasses</text>
  <text x="54" y="542" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#D1FAE5">Forage grade &amp; taste</text>
  <text x="54" y="564" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#A7F3D0">Seed harvest guide</text>

  <rect x="280" y="468" width="226" height="128" rx="18" fill="#F8BC1C" fill-opacity="0.16" stroke="#FCD34D" stroke-opacity="0.45" />
  <text x="300" y="512" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Forest Trees</text>
  <text x="300" y="542" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#FEF3C7">Seasonal leaf &amp; bark</text>
  <text x="300" y="564" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#FDE68A">Vidarbha flora guide</text>

  <rect x="34" y="616" width="226" height="128" rx="18" fill="#FFFFFF" fill-opacity="0.10" stroke="#FFFFFF" stroke-opacity="0.22" />
  <text x="54" y="660" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Visual ID Keys</text>
  <text x="54" y="690" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#D1FAE5">Inflorescence &amp; anatomy</text>
  <text x="54" y="712" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#A7F3D0">100% offline capable</text>

  <rect x="280" y="616" width="226" height="128" rx="18" fill="#FFFFFF" fill-opacity="0.10" stroke="#FFFFFF" stroke-opacity="0.22" />
  <text x="300" y="660" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Trilingual</text>
  <text x="300" y="690" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#D1FAE5">Marathi · Hindi · Eng</text>
  <text x="300" y="712" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#A7F3D0">Offline phrase cache</text>

  <!-- Footer -->
  <text x="270" y="846" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700" fill="#34D399" text-anchor="middle">Independent Educational Study Guide</text>
  <text x="270" y="872" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#A7F3D0" text-anchor="middle">Compiled by Govind Mendhe · Not a government app</text>
</svg>`;
}

function buildMobileDetailScreenshotSvg() {
  // Second 540 x 960 narrow Play Store / PWA Richer Install preview (Dark Glassmorphic Field Atlas & Species Detail)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">
  <defs>
    <linearGradient id="mdBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#061B11" />
      <stop offset="50%" stop-color="#0C3120" />
      <stop offset="100%" stop-color="#071E13" />
    </linearGradient>
    <linearGradient id="mdHero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#145338" />
      <stop offset="100%" stop-color="#0A2B1C" />
    </linearGradient>
  </defs>
  <rect width="540" height="960" fill="url(#mdBg)" />
  <rect x="0" y="0" width="540" height="72" fill="#05160E" />
  ${logoBadgeMarkup({ id: 'mdSmall', x: 20, y: 14, size: 44, radius: 10 })}
  <text x="76" y="44" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Species Field Card &amp; Visual ID Key</text>

  <!-- Species Hero Dark Glass Card -->
  <rect x="26" y="96" width="488" height="218" rx="24" fill="url(#mdHero)" stroke="#34D399" stroke-opacity="0.35" stroke-width="1.5" />
  <rect x="46" y="116" width="136" height="28" rx="10" fill="#10B981" />
  <text x="114" y="135" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#042114" text-anchor="middle">NATIVE GRASS</text>
  <rect x="380" y="116" width="114" height="28" rx="10" fill="#F8BC1C" fill-opacity="0.22" stroke="#FCD34D" stroke-opacity="0.5" />
  <text x="437" y="135" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#FDE68A" text-anchor="middle">High Forage</text>

  <text x="46" y="190" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">Marvel Grass</text>
  <text x="46" y="222" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-style="italic" fill="#6EE7B7">Dichanthium annulatum · Poaceae</text>
  <text x="46" y="256" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#D1FAE5">Paired purplish racemes · Sweet nutritious wild ungulate</text>
  <text x="46" y="278" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#D1FAE5">forage grass across central Indian meadows &amp; black soils.</text>

  <!-- 3 Modular Dark Glass Trait Tiles -->
  <rect x="26" y="334" width="152" height="106" rx="20" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.16" />
  <text x="44" y="366" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#6EE7B7">STATURE</text>
  <text x="44" y="396" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">60 - 120 cm</text>
  <text x="44" y="420" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" fill="#A7F3D0">Tufted perennial</text>

  <rect x="194" y="334" width="152" height="106" rx="20" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.16" />
  <text x="212" y="366" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#FCD34D">FLOWERING</text>
  <text x="212" y="396" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Aug - Nov</text>
  <text x="212" y="420" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" fill="#FEF3C7">Seed harvest peak</text>

  <rect x="362" y="334" width="152" height="106" rx="20" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.16" />
  <text x="380" y="366" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#6EE7B7">LEAF FEEL</text>
  <text x="380" y="396" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">Smooth</text>
  <text x="380" y="420" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" fill="#A7F3D0">Soft sweet blades</text>

  <!-- Diagnostic Characters Modular Panel -->
  <rect x="26" y="460" width="488" height="184" rx="22" fill="#FFFFFF" fill-opacity="0.07" stroke="#34D399" stroke-opacity="0.28" />
  <text x="46" y="496" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="700" fill="#34D399">Field Identification &amp; Anatomy</text>
  <circle cx="54" cy="528" r="4" fill="#10B981" />
  <text x="68" y="533" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#ECFDF5">Nodes bearded with white ring of fine silky hairs</text>
  <circle cx="54" cy="562" r="4" fill="#10B981" />
  <text x="68" y="567" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#ECFDF5">2 to 9 finger-like purplish-green paired racemes</text>
  <circle cx="54" cy="596" r="4" fill="#10B981" />
  <text x="68" y="601" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#ECFDF5">Prime grazing grass for Chital, Sambar &amp; Gaur</text>
  <circle cx="54" cy="628" r="4" fill="#F8BC1C" />
  <text x="68" y="633" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#FEF3C7">Side-by-side compare &amp; full-screen zoom gallery</text>

  <!-- Study Bookmark & Offline Tools Strip -->
  <rect x="26" y="664" width="234" height="114" rx="20" fill="#10B981" fill-opacity="0.18" stroke="#34D399" stroke-opacity="0.45" />
  <text x="46" y="704" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Study Bookmarks</text>
  <text x="46" y="732" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#D1FAE5">Starred species across</text>
  <text x="46" y="752" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#A7F3D0">all 5 flora categories</text>

  <rect x="280" y="664" width="234" height="114" rx="20" fill="#F8BC1C" fill-opacity="0.16" stroke="#FCD34D" stroke-opacity="0.45" />
  <text x="300" y="704" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Visual ID Key</text>
  <text x="300" y="732" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#FEF3C7">Inflorescence, leaf feel,</text>
  <text x="300" y="752" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#FDE68A">anatomy &amp; glossary</text>

  <!-- Bottom Navigation Preview Bar -->
  <rect x="26" y="838" width="488" height="72" rx="24" fill="#05160E" stroke="#FFFFFF" stroke-opacity="0.16" />
  <rect x="44" y="852" width="104" height="44" rx="14" fill="#10B981" />
  <text x="96" y="879" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700" fill="#042114" text-anchor="middle">Home</text>
  <text x="210" y="879" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700" fill="#A7F3D0" text-anchor="middle">Identify</text>
  <text x="330" y="879" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700" fill="#A7F3D0" text-anchor="middle">Add Species</text>
  <text x="450" y="879" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700" fill="#A7F3D0" text-anchor="middle">Settings</text>
</svg>`;
}

function buildWideScreenshotSvg() {
  // 1280 x 720 wide preview
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="wBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061B11" />
      <stop offset="60%" stop-color="#0E3B25" />
      <stop offset="100%" stop-color="#144E33" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#wBg)" />
  <rect x="0" y="0" width="1280" height="78" fill="#061810" />
  ${logoBadgeMarkup({ id: 'wSmall', x: 34, y: 15, size: 48, radius: 11 })}
  <text x="96" y="48" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">Pench Flora &amp; Grassland Field Atlas</text>

  ${logoBadgeMarkup({ id: 'wMain', x: 96, y: 185, size: 330, radius: 66 })}

  <text x="476" y="250" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700" fill="#FCD34D" letter-spacing="2.5">INDEPENDENT EDUCATIONAL BOTANICAL STUDY GUIDE</text>
  <text x="476" y="318" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="48" font-weight="700" fill="#FFFFFF">Pench Flora &amp; Grassland</text>
  <text x="476" y="376" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="48" font-weight="700" fill="#34D399">Field Atlas</text>
  <text x="476" y="432" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="21" fill="#D1FAE5">Offline species directory, visual ID keys, study bookmarks &amp; Marathi/Hindi</text>
  <text x="476" y="530" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="17" font-weight="700" fill="#34D399">Compiled by Govind Mendhe · govind.mendhe@gmail.com</text>
  <text x="476" y="560" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" fill="#A7F3D0">Educational reference app — not affiliated with any government agency</text>
</svg>`;
}

const require = createRequire(import.meta.url);
const { chromium } = require('/usr/local/share/bun-global/node_modules/playwright-core');

async function main() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    async function renderSvgToPng(svgContent, outPath, width, height) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      await page.setContent(
        `<!doctype html><html><head><style>*{margin:0;padding:0;box-sizing:border-box;}html,body{width:${width}px;height:${height}px;overflow:hidden;background:#071D12;}</style></head><body>${svgContent}</body></html>`,
        { waitUntil: 'load' }
      );
      await page.screenshot({ path: outPath, type: 'png', omitBackground: false });
      await page.close();
      // Ensure strict opaque 24-bit PNG (required by Google Play Console)
      execFileSync('convert', [outPath, '-background', '#071D12', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`]);
      console.log(`Generated ${path.relative(ROOT, outPath)} (${width}x${height})`);
    }

    // 1. Standard Play Store & PWA Icons (opaque PNG24, custom Pench Flora Field Atlas emblem)
    const standardSvg = buildSquareIconSvg({ maskable: false });
    await renderSvgToPng(standardSvg, path.join(PUBLIC_DIR, 'pwa-512x512.png'), 512, 512);
    execFileSync('convert', [path.join(PUBLIC_DIR, 'pwa-512x512.png'), '-resize', '192x192!', `PNG24:${path.join(PUBLIC_DIR, 'pwa-192x192.png')}`]);
    console.log('Generated public/pwa-192x192.png (192x192)');
    execFileSync('convert', [path.join(PUBLIC_DIR, 'pwa-512x512.png'), '-resize', '180x180!', `PNG24:${path.join(PUBLIC_DIR, 'apple-touch-icon.png')}`]);
    console.log('Generated public/apple-touch-icon.png (180x180)');

    // 2. Android Adaptive Maskable Icons (safe-zone padded custom emblem)
    const maskableSvg = buildSquareIconSvg({ maskable: true });
    await renderSvgToPng(maskableSvg, path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'), 512, 512);
    execFileSync('convert', [path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'), '-resize', '192x192!', `PNG24:${path.join(PUBLIC_DIR, 'pwa-maskable-192x192.png')}`]);
    console.log('Generated public/pwa-maskable-192x192.png (192x192)');

    // 3. Multi-resolution favicon.ico in both public/ and root
    execFileSync('convert', [
      path.join(PUBLIC_DIR, 'pwa-512x512.png'),
      '-define',
      'icon:auto-resize=48,32,16',
      path.join(PUBLIC_DIR, 'favicon.ico')
    ]);
    fs.copyFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), path.join(ROOT, 'favicon.ico'));
    console.log('Generated public/favicon.ico and favicon.ico');

    // 4. Google Play Store Feature Graphic (1024x500)
    await renderSvgToPng(buildFeatureGraphicSvg(), path.join(PUBLIC_DIR, 'playstore-feature-graphic.png'), 1024, 500);

    // 5. Play Store / Richer PWA Install Screenshots (2 narrow phone screenshots + 1 wide overview)
    await renderSvgToPng(buildMobileScreenshotSvg(), path.join(SCREENSHOTS_DIR, 'mobile-home.png'), 540, 960);
    await renderSvgToPng(buildMobileDetailScreenshotSvg(), path.join(SCREENSHOTS_DIR, 'mobile-detail.png'), 540, 960);
    await renderSvgToPng(buildWideScreenshotSvg(), path.join(SCREENSHOTS_DIR, 'wide-atlas.png'), 1280, 720);
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
  console.log('All Play Store & PWA custom Pench Flora Field Atlas assets generated successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
