/**
 * Automated Multi-Photo HD Species Pack ZIP Builder (Node / GitHub Actions)
 *
 * Fetches at least 5 distinct, verified, high-resolution reference photos per species
 * from iNaturalist (research-grade observations + taxon photos) with automatic fallback
 * to Wikimedia Commons and Wikipedia whenever a primary source returns fewer than 5 images.
 *
 * ZIP Layout (100% compatible with `extractPhotoZipBuffer` in `src/services/nativeStorage.ts`):
 *  - images/<species_id>/1.jpg
 *  - images/<species_id>/2.jpg
 *  - images/<species_id>/3.jpg
 *  - images/<species_id>/4.jpg
 *  - images/<species_id>/5.jpg
 *  - photo-manifest.json
 */

import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { coreGrassSpecies } from '../src/data/grasses';
import {
  curatedSpeciesPhotos,
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies
} from '../src/data/speciesPhotoIndex';
import {
  BotanicalAngleTag,
  fetchMultiSourceCandidatesForSpecies
} from '../src/services/multiPhotoFetcher';

interface ManifestFileEntry {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  index: number;
  fileName: string;
  bytes: number;
  width?: number;
  height?: number;
  sourceUrl: string;
  source: string;
  photographer: string;
  license: string;
  angleTag: BotanicalAngleTag;
}

const OUT_DIR = path.resolve(process.cwd(), 'dist-packs');
const SAFE_ZIP_NAME_RE = /^[a-zA-Z0-9._-]+\.zip$/;
const MIN_IMAGE_BYTES = 5_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MIN_IMAGE_WIDTH = 360;
const MIN_IMAGE_HEIGHT = 260;
const REQUEST_TIMEOUT_MS = 16_000;

function parseCliArgs(argv: string[]) {
  let outFile = 'grass-hd-photos-pack.zip';
  let limit = 0;
  let concurrency = 3;
  let minPhotos = 5;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      outFile = argv[++i].trim();
    } else if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
    } else if (arg === '--concurrency' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 6) concurrency = parsed;
    } else if (arg === '--min-photos' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 10) minPhotos = parsed;
    }
  }

  if (!SAFE_ZIP_NAME_RE.test(outFile)) {
    throw new Error(`Invalid output filename "${outFile}". Only safe .zip filenames are permitted.`);
  }

  return { outFile, limit, concurrency, minPhotos };
}

function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '::1' ||
      host === '[::1]' ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80')
    ) {
      return false;
    }
    const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (ipv4) {
      const a = Number(ipv4[1]);
      const b = Number(ipv4[2]);
      if (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 169 && b === 254) ||
        (a === 192 && b === 168) ||
        (a === 172 && b >= 16 && b <= 31)
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function detectImageExtension(buf: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  if (buf.byteLength < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

/**
 * Pure-JS image dimension reader for JPEG, PNG, and WebP headers so blurry/tiny
 * thumbnails (< 360x260px) are rejected even without native image libraries.
 */
function readImageDimensions(
  buf: Uint8Array,
  ext: 'jpg' | 'png' | 'webp'
): { width: number; height: number } | null {
  try {
    if (ext === 'png' && buf.byteLength >= 24) {
      const width =
        ((buf[16] << 24) | (buf[17] << 16) | (buf[18] << 8) | buf[19]) >>> 0;
      const height =
        ((buf[20] << 24) | (buf[21] << 16) | (buf[22] << 8) | buf[23]) >>> 0;
      if (width > 0 && height > 0) return { width, height };
    }

    if (ext === 'jpg') {
      let offset = 2;
      while (offset + 9 < buf.byteLength) {
        if (buf[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buf[offset + 1];
        // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          const height = (buf[offset + 5] << 8) | buf[offset + 6];
          const width = (buf[offset + 7] << 8) | buf[offset + 8];
          if (width > 0 && height > 0) return { width, height };
          break;
        }
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
          offset += 2;
          continue;
        }
        const segLen = (buf[offset + 2] << 8) | buf[offset + 3];
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }

    if (ext === 'webp' && buf.byteLength >= 30) {
      const chunk = String.fromCharCode(buf[12], buf[13], buf[14], buf[15]);
      if (chunk === 'VP8X') {
        const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        return { width, height };
      }
      if (chunk === 'VP8 ' && buf.byteLength >= 30) {
        const width = (buf[26] | (buf[27] << 8)) & 0x3fff;
        const height = (buf[28] | (buf[29] << 8)) & 0x3fff;
        if (width > 0 && height > 0) return { width, height };
      }
      if (chunk === 'VP8L' && buf.byteLength >= 25) {
        const b0 = buf[21];
        const b1 = buf[22];
        const b2 = buf[23];
        const b3 = buf[24];
        const width = 1 + (((b1 & 0x3f) << 8) | b0);
        const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        return { width, height };
      }
    }
  } catch {}
  return null;
}

function computeByteFingerprint(bytes: Uint8Array): string {
  const len = bytes.byteLength;
  const sampleCount = 24;
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < sampleCount; i++) {
    const pos = Math.min(len - 1, Math.floor((i * len) / sampleCount));
    hash = Math.imul(hash ^ bytes[pos], 16777619) >>> 0;
  }
  return `${len}:${hash.toString(16)}`;
}

async function fetchValidatedImage(
  url: string
): Promise<{
  bytes: Uint8Array;
  ext: 'jpg' | 'png' | 'webp';
  width?: number;
  height?: number;
} | null> {
  if (!isSafePublicHttpUrl(url)) return null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'FloraGrasslandPench-PackBuilder/2.0 (Botanical Field Atlas)',
          Accept: 'image/jpeg,image/webp,image/png,image/*;q=0.8'
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!resp.ok) {
        if (resp.status === 429 || resp.status >= 500) {
          await new Promise((r) => setTimeout(r, 900 * (attempt + 1)));
          continue;
        }
        return null;
      }
      const arr = new Uint8Array(await resp.arrayBuffer());
      if (arr.byteLength < MIN_IMAGE_BYTES || arr.byteLength > MAX_IMAGE_BYTES) {
        return null;
      }
      const ext = detectImageExtension(arr);
      if (!ext) return null;

      const dims = readImageDimensions(arr, ext);
      if (dims) {
        if (dims.width < MIN_IMAGE_WIDTH || dims.height < MIN_IMAGE_HEIGHT) {
          return null;
        }
        const ratio = Math.max(dims.width / dims.height, dims.height / dims.width);
        if (ratio > 4.2) return null;
      }

      return { bytes: arr, ext, width: dims?.width, height: dims?.height };
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }
  }
  return null;
}

function loadOptionalCuratedJson(): Record<string, { photoUrl?: string }> {
  try {
    const jsonPath = path.resolve(process.cwd(), 'public', 'all_curated_photos.json');
    if (fs.existsSync(jsonPath)) {
      const raw = fs.readFileSync(jsonPath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  return {};
}

async function main() {
  const { outFile, limit, concurrency, minPhotos } = parseCliArgs(process.argv.slice(2));

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outputPath = path.resolve(OUT_DIR, outFile);
  if (!outputPath.startsWith(OUT_DIR + path.sep)) {
    throw new Error('Refusing to write outside dist-packs directory.');
  }

  const extraCurated = loadOptionalCuratedJson();
  const speciesList = limit > 0 ? coreGrassSpecies.slice(0, limit) : coreGrassSpecies;
  const total = speciesList.length;

  console.log(
    `[PhotoPack] Building ${outFile} for ${total} species (target=${minPhotos} photos/species, concurrency=${concurrency})...`
  );

  const zip = new JSZip();
  const manifestEntries: ManifestFileEntry[] = [];
  const speciesSummary: Record<string, { scientificName: string; count: number; files: string[] }> = {};
  let completed = 0;
  let speciesWithFullSet = 0;
  let totalImagesSaved = 0;
  let skippedSpecies = 0;
  let cursor = 0;

  const worker = async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= total) break;

      const sp = speciesList[idx];
      const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      const curated = getCuratedPhotoForSpecies(sp.id, sp.scientificName) || curatedSpeciesPhotos[sp.id];
      const gallery = getCuratedPhotoGalleryForSpecies(sp.id, sp.scientificName);
      const jsonHit = extraCurated[sp.id]?.photoUrl;

      const seeds: Array<{
        url: string;
        source?: string;
        photographer?: string;
        license?: string;
        caption?: string;
      }> = [];

      if (curated?.photoUrl) {
        seeds.push({
          url: curated.photoUrl,
          source: curated.source,
          photographer: curated.photographer,
          license: curated.license,
          caption: curated.caption
        });
      }
      if (sp.defaultPhotoUrl) {
        seeds.push({
          url: sp.defaultPhotoUrl,
          source: sp.photoAttribution?.source,
          photographer: sp.photoAttribution?.photographer,
          license: sp.photoAttribution?.license,
          caption: sp.photoAttribution?.caption
        });
      }
      if (jsonHit) {
        seeds.push({ url: jsonHit, source: 'Curated Botanical Archive' });
      }
      for (const g of gallery) {
        if (g.photoUrl) {
          seeds.push({
            url: g.photoUrl,
            source: g.source,
            photographer: g.photographer,
            license: g.license,
            caption: g.caption
          });
        }
      }

      const candidates = await fetchMultiSourceCandidatesForSpecies({
        speciesId: sp.id,
        scientificName: sp.scientificName,
        plantType: sp.plantType,
        minPhotos,
        desiredCandidates: minPhotos + 7,
        seedUrls: seeds,
        timeoutMs: REQUEST_TIMEOUT_MS
      });

      const seenFingerprints = new Set<string>();
      const savedFiles: string[] = [];

      for (const cand of candidates) {
        if (savedFiles.length >= minPhotos) break;
        const fetched = await fetchValidatedImage(cand.url);
        if (!fetched) continue;

        const fp = computeByteFingerprint(fetched.bytes);
        if (seenFingerprints.has(fp)) continue;
        seenFingerprints.add(fp);

        const photoIdx = savedFiles.length + 1;
        // Standard indexed naming convention: images/<species_id>/1.jpg, 2.jpg, 3.jpg, 4.jpg, 5.jpg
        const fileExt = fetched.ext === 'jpg' ? 'jpg' : fetched.ext;
        const fileName = `images/${safeId}/${photoIdx}.${fileExt}`;

        zip.file(fileName, fetched.bytes);
        savedFiles.push(fileName);
        totalImagesSaved += 1;

        manifestEntries.push({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          marathiName: sp.marathiName,
          index: photoIdx,
          fileName,
          bytes: fetched.bytes.byteLength,
          width: fetched.width ?? cand.width,
          height: fetched.height ?? cand.height,
          sourceUrl: cand.url,
          source: cand.source,
          photographer: cand.photographer,
          license: cand.license,
          angleTag: cand.angleTag
        });
      }

      if (savedFiles.length > 0) {
        speciesSummary[sp.id] = {
          scientificName: sp.scientificName,
          count: savedFiles.length,
          files: savedFiles
        };
        if (savedFiles.length >= minPhotos) {
          speciesWithFullSet += 1;
        }
      } else {
        skippedSpecies += 1;
      }

      completed += 1;
      console.log(
        `[PhotoPack] Packing species ${completed}/${total} — ${savedFiles.length}/${minPhotos} images saved (${sp.scientificName})`
      );

      // Gentle delay to stay well within iNaturalist/Wikimedia public API rate limits
      await new Promise((r) => setTimeout(r, 120));
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, () => worker())
  );

  if (manifestEntries.length === 0) {
    throw new Error('No species photos could be fetched. Aborting ZIP generation.');
  }

  // Sort manifest deterministically by speciesId then image index
  manifestEntries.sort((a, b) =>
    a.speciesId !== b.speciesId ? a.speciesId.localeCompare(b.speciesId) : a.index - b.index
  );

  const isPartial = outFile.includes('update');
  const manifest = {
    version: 2,
    generatedAt: new Date().toISOString(),
    mode: isPartial ? 'partial' : 'full',
    isPartialUpdate: isPartial,
    scope: limit > 0 ? `limit_${limit}` : 'all',
    photosPerSpeciesTarget: minPhotos,
    totalSpecies: Object.keys(speciesSummary).length,
    totalFiles: manifestEntries.length,
    speciesSummary,
    files: manifestEntries
  };

  zip.file('photo-manifest.json', JSON.stringify(manifest, null, 2));

  console.log(
    `[PhotoPack] Packing ${manifestEntries.length} verified photos (${Object.keys(speciesSummary).length} species, ${speciesWithFullSet} with ${minPhotos}/${minPhotos}) into ${outputPath}...`
  );
  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'STORE'
  });

  fs.writeFileSync(outputPath, zipBuffer);
  const mb = (zipBuffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(
    `[PhotoPack] Done! Wrote ${outFile} (${mb} MB, ${manifestEntries.length} photos across ${Object.keys(speciesSummary).length} species, ${skippedSpecies} skipped).`
  );
}

main().catch((err) => {
  console.error('[PhotoPack] Fatal error:', err?.message || err);
  process.exit(1);
});
