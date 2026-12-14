/**
 * Publisher Brand Kit Downloader (App Logo PNG + Official App Brochure PNG + Feature Graphic)
 *
 * Works 100% offline in both Web browsers and Capacitor Android APKs via `saveOrDownloadBlob`
 * (saving to Android Documents/PenchFloraAtlas/exports or Share sheet, and standard browser download on desktop).
 */

import { GrassSpecies } from '../types';
import { APP_VERSION } from '../services/mobileAppCapabilities';
import { NativeFileSaveResult, saveOrDownloadBlob } from './nativeFileExport';

const APP_LOGO_PRIMARY_URL = './assets/aistudio/Flora-and-Grassland-Pench-Logo_4f76919b.png';
const APP_LOGO_FALLBACK_URL = './pwa-512x512.png';
const FEATURE_GRAPHIC_URL = './playstore-feature-graphic.png';

async function fetchFirstAvailableBlob(urls: string[]): Promise<Blob | null> {
  for (const url of urls) {
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob && blob.size > 100) return blob;
      }
    } catch {}
  }
  return null;
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Downloads the high-resolution Application Logo PNG for the publisher.
 */
export async function downloadPublisherAppLogo(): Promise<NativeFileSaveResult> {
  const blob = await fetchFirstAvailableBlob([APP_LOGO_PRIMARY_URL, APP_LOGO_FALLBACK_URL]);
  if (!blob) {
    throw new Error('App logo asset could not be loaded.');
  }
  return saveOrDownloadBlob(blob, 'Flora-and-Grassland-Pench-Logo.png', {
    tryNativeShare: false,
    shareTitle: 'Flora and Grassland (Pench) — App Logo'
  });
}

/**
 * Downloads the 1024x500 Google Play Feature Banner PNG if available.
 */
export async function downloadPublisherFeatureGraphic(): Promise<NativeFileSaveResult> {
  const blob = await fetchFirstAvailableBlob([FEATURE_GRAPHIC_URL]);
  if (!blob) {
    throw new Error('Feature graphic asset could not be loaded.');
  }
  return saveOrDownloadBlob(blob, 'Flora-and-Grassland-Pench-Feature-Banner.png', {
    tryNativeShare: false,
    shareTitle: 'Flora and Grassland (Pench) — Feature Graphic'
  });
}

/**
 * Generates & downloads a crisp, high-resolution A4 Portrait Publisher Brochure PNG (1600×2260)
 * matching the exact Dark Forest Glass theme, live species counts, trilingual identity, and features.
 */
export async function downloadPublisherBrochure(
  allSpecies: GrassSpecies[]
): Promise<NativeFileSaveResult> {
  const W = 1600;
  const H = 2260;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas rendering unavailable on this device.');
  }

  // Count live species breakdown
  const totalCount = allSpecies.length;
  const counts = {
    grass: 0,
    tree: 0,
    medicinal: 0,
    legume: 0,
    weed: 0,
    climber: 0,
    fungi: 0
  };
  for (const sp of allSpecies) {
    if (sp.plantType === 'tree') counts.tree++;
    else if (sp.plantType === 'medicinal') counts.medicinal++;
    else if (sp.plantType === 'legume') counts.legume++;
    else if (sp.plantType === 'weed') counts.weed++;
    else if (sp.plantType === 'climber_parasite') counts.climber++;
    else if (sp.plantType === 'fungi_algae_lichen') counts.fungi++;
    else counts.grass++;
  }

  // Load brand logo & feature graphic offline
  const [logoImg, featureImg] = await Promise.all([
    loadImageElement(APP_LOGO_PRIMARY_URL).then((im) => im || loadImageElement(APP_LOGO_FALLBACK_URL)),
    loadImageElement(FEATURE_GRAPHIC_URL)
  ]);

  // 1. Deep Forest Gradient Background (#061810 -> #0A2518 -> #05130C)
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#05150E');
  bgGrad.addColorStop(0.45, '#092417');
  bgGrad.addColorStop(1, '#04120B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient emerald & golden radial glows
  const glow1 = ctx.createRadialGradient(320, 260, 40, 320, 260, 720);
  glow1.addColorStop(0, 'rgba(34, 197, 94, 0.22)');
  glow1.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(1320, 1780, 30, 1320, 1780, 680);
  glow2.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
  glow2.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Outer elegant brochure border frame
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 44);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Hero Header Band (Glass Panel)
  drawRoundedRect(ctx, 92, 92, W - 184, 370, 36);
  ctx.fillStyle = 'rgba(6, 24, 16, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // App Logo Emblem inside frosted rounded square
  const logoSize = 236;
  const logoX = 148;
  const logoY = 158;
  ctx.save();
  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 52);
  ctx.fillStyle = '#1E4627';
  ctx.fill();
  ctx.clip();
  if (logoImg) {
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
  }
  ctx.restore();
  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 52);
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Eyebrow badge
  const textX = 432;
  ctx.fillStyle = '#34D399';
  ctx.font = '700 24px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText('INDEPENDENT EDUCATIONAL BOTANICAL FIELD ATLAS', textX, 184);

  // Main Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText('Flora & Grassland (Pench)', textX, 258);

  // Marathi & Hindi Subtitle
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 32px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText('पेंच वनस्पती व गवताळ कुरण अभ्यास ॲटलस  •  मराठी | हिंदी | English', textX, 314);

  // Tagline
  ctx.fillStyle = '#A9C4B5';
  ctx.font = '500 25px "Noto Sans Devanagari", "Roboto", sans-serif';
  const taglineLines = wrapTextLines(
    ctx,
    'Complete offline field guide for forest staff, botanists, students & nature enthusiasts documenting Satpura–Pench grasslands, forest trees, medicinal herbs, climbers & fungi.',
    1020
  );
  taglineLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, textX, 368 + idx * 36);
  });

  // 3. Optional Feature Visual Showcase Strip
  let cursorY = 500;
  if (featureImg) {
    const bannerH = 260;
    const bannerW = W - 184;
    ctx.save();
    drawRoundedRect(ctx, 92, cursorY, bannerW, bannerH, 28);
    ctx.clip();
    const imgRatio = featureImg.width / Math.max(1, featureImg.height);
    const boxRatio = bannerW / bannerH;
    let drawW = bannerW;
    let drawH = bannerH;
    let dx = 92;
    let dy = cursorY;
    if (imgRatio > boxRatio) {
      drawH = bannerH;
      drawW = drawH * imgRatio;
      dx = 92 + (bannerW - drawW) / 2;
    } else {
      drawW = bannerW;
      drawH = drawW / imgRatio;
      dy = cursorY + (bannerH - drawH) / 2;
    }
    ctx.drawImage(featureImg, dx, dy, drawW, drawH);
    const veil = ctx.createLinearGradient(0, cursorY, 0, cursorY + bannerH);
    veil.addColorStop(0, 'rgba(6, 24, 16, 0.10)');
    veil.addColorStop(1, 'rgba(6, 24, 16, 0.62)');
    ctx.fillStyle = veil;
    ctx.fillRect(92, cursorY, bannerW, bannerH);
    ctx.restore();

    drawRoundedRect(ctx, 92, cursorY, bannerW, bannerH, 28);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bottom overlay caption inside banner
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Noto Sans Devanagari", "Roboto", sans-serif';
    ctx.fillText(
      `Version ${APP_VERSION}  ·  ${totalCount}+ Verified Species Profiles  ·  100% Offline Ready`,
      132,
      cursorY + bannerH - 34
    );
    cursorY += bannerH + 38;
  }

  // 4. Live Atlas Coverage Stats Row (4 Glass Tiles)
  const statCards = [
    { value: `${totalCount}+`, label: 'Total Flora Species', accent: '#22C55E' },
    { value: `${counts.grass + counts.legume}`, label: 'Grasses & Legumes', accent: '#34D399' },
    { value: `${counts.tree + counts.medicinal}`, label: 'Trees & Medicinal', accent: '#FBBF24' },
    { value: '3 Languages', label: 'Marathi · Hindi · Eng', accent: '#5EEAD4' }
  ];
  const statGap = 24;
  const statW = (W - 184 - statGap * 3) / 4;
  const statH = 154;

  statCards.forEach((st, i) => {
    const sx = 92 + i * (statW + statGap);
    drawRoundedRect(ctx, sx, cursorY, statW, statH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = st.accent;
    ctx.font = '800 46px "Roboto", system-ui, sans-serif';
    ctx.fillText(st.value, sx + 28, cursorY + 78);

    ctx.fillStyle = '#E5F2EC';
    ctx.font = '600 22px "Noto Sans Devanagari", "Roboto", sans-serif';
    ctx.fillText(st.label, sx + 28, cursorY + 122);
  });

  cursorY += statH + 44;

  // 5. Key Capabilities Grid (2 Columns × 3 Rows)
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 26px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText('KEY FIELD CAPABILITIES  •  प्रमुख वैशिष्ट्ये', 96, cursorY);
  cursorY += 32;

  const features = [
    {
      num: '1',
      title: 'Sure-Shot Field Identification',
      desc: 'Uncropped species photography, 2.6× optical field loupe, real-scale comparisons, and 3-second primary field diagnostic checks.'
    },
    {
      num: '2',
      title: 'Natural Trilingual Voice Guide',
      desc: 'Calm documentary voice narration in pure Marathi, Hindi, and English with Play/Pause, -10s/+10s seek, scrubber, and offline voice packs.'
    },
    {
      num: '3',
      title: 'Deep-Forest 100% Offline Mode',
      desc: 'Download full language voice packs and HD photo packs once; works cleanly in zero-network tiger reserve beats and meadows.'
    },
    {
      num: '4',
      title: 'Ecology, Forage & Wildlife Links',
      desc: 'Grazing palatability ratings, tender vs mature forage phases, 12-month phenology calendars, and herbivore/bird dependency guides.'
    },
    {
      num: '5',
      title: 'Tough ID Key & Side-by-Side Diff',
      desc: 'Resolve tricky look-alike grasses, weeds, and forest trees side-by-side with clear 1-point distinguishing traits and safety warnings.'
    },
    {
      num: '6',
      title: 'Built for Android Phones & Tablets',
      desc: 'Privacy-first (zero login required), GPU-smooth 60 FPS dark forest glass UI, adjustable font scale, and QR trail signboard export.'
    }
  ];

  const colGap = 28;
  const cardW = (W - 184 - colGap) / 2;
  const cardH = 224;
  const rowGap = 24;

  features.forEach((feat, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const fx = 92 + col * (cardW + colGap);
    const fy = cursorY + row * (cardH + rowGap);

    drawRoundedRect(ctx, fx, fy, cardW, cardH, 26);
    ctx.fillStyle = 'rgba(6, 25, 16, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emerald circle number badge
    ctx.beginPath();
    ctx.arc(fx + 46, fy + 48, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '800 24px "Roboto", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(feat.num, fx + 46, fy + 56);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 28px "Noto Sans Devanagari", "Roboto", sans-serif';
    ctx.fillText(feat.title, fx + 84, fy + 58);

    ctx.fillStyle = '#B8D0C3';
    ctx.font = '500 22px "Noto Sans Devanagari", "Roboto", sans-serif';
    const descLines = wrapTextLines(ctx, feat.desc, cardW - 64);
    descLines.slice(0, 4).forEach((line, li) => {
      ctx.fillText(line, fx + 32, fy + 108 + li * 32);
    });
  });

  cursorY += 3 * cardH + 2 * rowGap + 38;

  // 6. Category Breakdown Strip
  drawRoundedRect(ctx, 92, cursorY, W - 184, 114, 24);
  ctx.fillStyle = 'rgba(66, 46, 12, 0.42)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.30)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 22px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText('ATLAS TAXONOMIC COVERAGE', 128, cursorY + 44);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 23px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText(
    `Grasses: ${counts.grass}  ·  Trees: ${counts.tree}  ·  Medicinal: ${counts.medicinal}  ·  Legumes: ${counts.legume}  ·  Weeds: ${counts.weed}  ·  Creepers/Vanda: ${counts.climber}  ·  Fungi/Lichens: ${counts.fungi}`,
    128,
    cursorY + 86
  );

  // 7. Clean Publisher Footer Bar
  const footerY = H - 196;
  drawRoundedRect(ctx, 92, footerY, W - 184, 112, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 26px "Noto Sans Devanagari", "Roboto", sans-serif';
  ctx.fillText('Published by Govind Mendhe  •  Independent Educational Field Atlas', 128, footerY + 48);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = '600 22px "Roboto", monospace';
  ctx.fillText('Contact: govind.mendhe@gmail.com  ·  Android APK & Web PWA', 128, footerY + 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 24px "Roboto", sans-serif';
  ctx.fillText(`v${APP_VERSION}`, W - 128, footerY + 66);
  ctx.textAlign = 'left';

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 0.96)
  );
  if (!blob) {
    throw new Error('Could not export brochure image.');
  }

  return saveOrDownloadBlob(blob, `Flora-and-Grassland-Pench-Brochure-v${APP_VERSION}.png`, {
    tryNativeShare: false,
    shareTitle: 'Flora and Grassland (Pench) — Official Brochure'
  });
}
