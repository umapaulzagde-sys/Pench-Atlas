/**
 * Admin Batch HD Species Photo ZIP Exporter (Web / AI Studio Preview ONLY)
 *
 * Collects all curated species photo URLs across `speciesPhotoIndex.ts`, `all_curated_photos.json`,
 * and all 7 species datasets, resizes/optimizes oversized photos on an HTML5 <canvas>
 * (max width 1200px, JPEG quality 0.82), and downloads `grass-hd-photos-pack.zip`
 * containing `<species_id>.jpg` + `photo-manifest.json`.
 *
 * NEVER runs inside the standalone Android APK.
 */

import JSZip from 'jszip';
import { coreGrassSpecies } from '../data/grasses';
import {
  curatedSpeciesPhotos,
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies
} from '../data/speciesPhotoIndex';
import { GrassSpecies } from '../types';
import { isAdminWebPreviewMode } from '../config/offlineMediaConfig';

export interface AdminPhotoExportProgress {
  status: 'idle' | 'running' | 'paused' | 'packing' | 'done' | 'cancelled' | 'error';
  packed: number;
  succeeded: number;
  skipped: number;
  total: number;
  currentSpeciesName: string;
  percent: number;
  message: string;
}

export interface AdminPhotoExportController {
  pause: () => void;
  resume: () => void;
  cancel: () => void;
  downloadCurrentZip: () => Promise<boolean>;
}

export interface PhotoManifestEntry {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  fileName: string;
  width: number;
  height: number;
  bytes: number;
  sourceUrl: string;
}

const MAX_WIDTH_PX = 1200;
const JPEG_QUALITY = 0.82;

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function fetchImageBlobWithProxyFallback(url: string): Promise<Blob | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null;

  // Prefer preview server proxy first to guarantee clean CORS canvas draw
  try {
    const proxied = await fetch(`/api/offline-image-proxy?url=${encodeURIComponent(url)}`);
    if (proxied.ok) {
      const blob = await proxied.blob();
      if (blob.size > 512 && blob.type.startsWith('image/')) {
        return blob;
      }
    }
  } catch {}

  try {
    const direct = await fetch(url, { mode: 'cors' });
    if (direct.ok) {
      const blob = await direct.blob();
      if (blob.size > 512 && blob.type.startsWith('image/')) {
        return blob;
      }
    }
  } catch {}

  return null;
}

async function optimizeBlobOnCanvas(
  sourceBlob: Blob
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const objectUrl = URL.createObjectURL(sourceBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode error'));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return null;

    const scale = natW > MAX_WIDTH_PX ? MAX_WIDTH_PX / natW : 1;
    const outW = Math.max(1, Math.round(natW * scale));
    const outH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, outW, outH);

    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY)
    );
    if (!jpegBlob || jpegBlob.size < 400) return null;
    const buf = await jpegBlob.arrayBuffer();
    return { bytes: new Uint8Array(buf), width: outW, height: outH };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function loadOptionalCuratedJson(): Promise<Record<string, { photoUrl?: string }>> {
  try {
    const res = await fetch('/all_curated_photos.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') return data;
    }
  } catch {}
  return {};
}

export function startAdminPhotoZipExport(options: {
  speciesList?: GrassSpecies[];
  onProgress: (progress: AdminPhotoExportProgress) => void;
}): AdminPhotoExportController {
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;

  let paused = false;
  let cancelled = false;
  let resumeResolver: (() => void) | null = null;

  const zip = new JSZip();
  const manifestEntries: PhotoManifestEntry[] = [];
  const total = allTaxa.length;

  const waitIfPaused = async () => {
    while (paused && !cancelled) {
      await new Promise<void>((resolve) => {
        resumeResolver = resolve;
      });
    }
  };

  const buildAndDownloadZip = async (): Promise<boolean> => {
    if (manifestEntries.length === 0) return false;
    const manifest = {
      generatedAt: new Date().toISOString(),
      maxWidthPx: MAX_WIDTH_PX,
      jpegQuality: JPEG_QUALITY,
      totalFiles: manifestEntries.length,
      files: manifestEntries
    };
    zip.file('photo-manifest.json', JSON.stringify(manifest, null, 2));
    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 5 }
    });
    triggerBlobDownload(zipBlob, 'grass-hd-photos-pack.zip');
    return true;
  };

  const run = async () => {
    if (!isAdminWebPreviewMode()) {
      options.onProgress({
        status: 'error',
        packed: 0,
        succeeded: 0,
        skipped: 0,
        total,
        currentSpeciesName: '',
        percent: 0,
        message: 'Admin photo exporter is only available in desktop / AI Studio web preview mode.'
      });
      return;
    }

    const extraCurated = await loadOptionalCuratedJson();
    let packed = 0;
    let succeeded = 0;
    let skipped = 0;

    for (const sp of allTaxa) {
      if (cancelled) break;
      await waitIfPaused();
      if (cancelled) break;

      const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      const fileName = `${safeId}.jpg`;

      options.onProgress({
        status: paused ? 'paused' : 'running',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: sp.marathiName,
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `Packed ${packed} / ${total} — Optimizing ${sp.marathiName} (max 1200px JPEG)...`
      });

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
        const blob = await fetchImageBlobWithProxyFallback(candidateUrl);
        if (!blob) continue;
        const optimized = await optimizeBlobOnCanvas(blob);
        if (!optimized) continue;

        zip.file(fileName, optimized.bytes);
        manifestEntries.push({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          marathiName: sp.marathiName,
          fileName,
          width: optimized.width,
          height: optimized.height,
          bytes: optimized.bytes.byteLength,
          sourceUrl: candidateUrl
        });
        succeeded += 1;
        written = true;
        break;
      }

      if (!written) {
        skipped += 1;
      }
      packed += 1;
    }

    if (cancelled) {
      options.onProgress({
        status: 'cancelled',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: '',
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `Cancelled at ${packed} / ${total} (${succeeded} HD photos ready).`
      });
      return;
    }

    options.onProgress({
      status: 'packing',
      packed,
      succeeded,
      skipped,
      total,
      currentSpeciesName: '',
      percent: 98,
      message: `Packing ${succeeded} HD JPEG photos + photo-manifest.json into grass-hd-photos-pack.zip...`
    });

    const downloaded = await buildAndDownloadZip();
    options.onProgress({
      status: downloaded ? 'done' : 'error',
      packed,
      succeeded,
      skipped,
      total,
      currentSpeciesName: '',
      percent: 100,
      message: downloaded
        ? `Downloaded grass-hd-photos-pack.zip (${succeeded} HD photos, ${skipped} skipped).`
        : 'No photos could be packed.'
    });
  };

  void run();

  return {
    pause: () => {
      paused = true;
      options.onProgress({
        status: 'paused',
        packed: manifestEntries.length,
        succeeded: manifestEntries.length,
        skipped: 0,
        total,
        currentSpeciesName: '',
        percent: Math.round((manifestEntries.length / Math.max(1, total)) * 100),
        message: `Paused (${manifestEntries.length} HD photos buffered — resume or download partial ZIP).`
      });
    },
    resume: () => {
      paused = false;
      if (resumeResolver) {
        const fn = resumeResolver;
        resumeResolver = null;
        fn();
      }
    },
    cancel: () => {
      cancelled = true;
      paused = false;
      if (resumeResolver) {
        const fn = resumeResolver;
        resumeResolver = null;
        fn();
      }
    },
    downloadCurrentZip: buildAndDownloadZip
  };
}
