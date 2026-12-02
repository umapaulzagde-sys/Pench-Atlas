/**
 * Automated HD Species Photo Pack ZIP Builder (Node / GitHub Actions)
 *
 * Builds `grass-hd-photos-pack.zip` (or `grass-hd-photos-update.zip`) directly from the
 * verified species dataset and curated botanical photo index so the admin never has to
 * manually download or upload 400+ photos from a browser.
 *
 * Output ZIP format is 100% compatible with `extractPhotoZipBuffer` in `src/services/nativeStorage.ts`.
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

interface ManifestFileEntry {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  fileName: string;
  bytes: number;
  sourceUrl: string;
}

const OUT_DIR = path.resolve(process.cwd(), 'dist-packs');
const SAFE_ZIP_NAME_RE = /^[a-zA-Z0-9._-]+\.zip$/;
const MIN_IMAGE_BYTES = 512;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 16_000;

function parseCliArgs(argv: string[]) {
  let outFile = 'grass-hd-photos-pack.zip';
  let limit = 0;
  let concurrency = 4;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      outFile = argv[++i].trim();
    } else if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
    } else if (arg === '--concurrency' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 8) concurrency = parsed;
    }
  }

  if (!SAFE_ZIP_NAME_RE.test(outFile)) {
    throw new Error(`Invalid output filename "${outFile}". Only safe .zip filenames are permitted.`);
  }

  return { outFile, limit, concurrency };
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
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // WebP: RIFF....WEBP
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

async function fetchValidatedImage(
  url: string
): Promise<{ bytes: Uint8Array; ext: 'jpg' | 'png' | 'webp' } | null> {
  if (!isSafePublicHttpUrl(url)) return null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'FloraGrasslandPench-PackBuilder/1.0 (Botanical Field Atlas)',
          Accept: 'image/jpeg,image/webp,image/png,image/*;q=0.8'
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!resp.ok) {
        if (resp.status === 429 || resp.status >= 500) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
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
      return { bytes: arr, ext };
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
  const { outFile, limit, concurrency } = parseCliArgs(process.argv.slice(2));

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outputPath = path.resolve(OUT_DIR, outFile);
  if (!outputPath.startsWith(OUT_DIR + path.sep)) {
    throw new Error('Refusing to write outside dist-packs directory.');
  }

  const extraCurated = loadOptionalCuratedJson();
  const speciesList = limit > 0 ? coreGrassSpecies.slice(0, limit) : coreGrassSpecies;
  const total = speciesList.length;

  console.log(`[PhotoPack] Building ${outFile} for ${total} species (concurrency=${concurrency})...`);

  const zip = new JSZip();
  const manifestEntries: ManifestFileEntry[] = [];
  let completed = 0;
  let succeeded = 0;
  let skipped = 0;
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

      const candidateUrls = Array.from(
        new Set(
          [
            curated?.photoUrl,
            sp.defaultPhotoUrl,
            jsonHit,
            ...gallery.slice(0, 2).map((g) => g.photoUrl)
          ].filter((u): u is string => Boolean(u && /^https?:\/\//i.test(u)))
        )
      );

      let written = false;
      for (const candidateUrl of candidateUrls) {
        const fetched = await fetchValidatedImage(candidateUrl);
        if (!fetched) continue;

        const fileName = `${safeId}.${fetched.ext}`;
        zip.file(fileName, fetched.bytes);
        manifestEntries.push({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          marathiName: sp.marathiName,
          fileName,
          bytes: fetched.bytes.byteLength,
          sourceUrl: candidateUrl
        });
        succeeded += 1;
        written = true;
        break;
      }

      if (!written) {
        skipped += 1;
      }

      completed += 1;
      if (completed % 25 === 0 || completed === total) {
        console.log(
          `[PhotoPack] Progress: ${completed}/${total} (${succeeded} packed, ${skipped} skipped)`
        );
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, () => worker()));

  if (manifestEntries.length === 0) {
    throw new Error('No species photos could be fetched. Aborting ZIP generation.');
  }

  // Sort manifest deterministically by speciesId
  manifestEntries.sort((a, b) => a.speciesId.localeCompare(b.speciesId));

  const isPartial = outFile.includes('update');
  const manifest = {
    generatedAt: new Date().toISOString(),
    mode: isPartial ? 'partial' : 'full',
    isPartialUpdate: isPartial,
    scope: limit > 0 ? `limit_${limit}` : 'all',
    totalFiles: manifestEntries.length,
    files: manifestEntries
  };

  zip.file('photo-manifest.json', JSON.stringify(manifest, null, 2));

  console.log(`[PhotoPack] Packing ${manifestEntries.length} verified photos into ${outputPath}...`);
  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'STORE'
  });

  fs.writeFileSync(outputPath, zipBuffer);
  const mb = (zipBuffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(
    `[PhotoPack] Done! Wrote ${outFile} (${mb} MB, ${manifestEntries.length} photos, ${skipped} skipped).`
  );
}

main().catch((err) => {
  console.error('[PhotoPack] Fatal error:', err?.message || err);
  process.exit(1);
});
