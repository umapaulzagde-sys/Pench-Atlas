/**
 * Admin Batch HD Species Photo ZIP Exporter (Web / AI Studio Preview ONLY)
 *
 * - Runs as a resilient module-level singleton so React re-renders or closing the About dialog
 *   NEVER cancel an active export mid-run!
 * - Uses memory-safe STORE ZIP mode (JPEGs are already compressed; DEFLATE wastes RAM/CPU and
 *   causes browser OOM failures on 300+ photos) and a 60s blob URL retention window.
 * - Supports Full Pack AND Partial Update ZIP export (New/Missing Only, Community Added Only,
 *   or By Category) + Batch Limit + Download Partial Anytime.
 * - Reuses locally cached IndexedDB photo blobs first (0ms), then fetches through the
 *   expanded `/api/offline-image-proxy` with clean timeouts.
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
import { dbService } from './db';
import { saveExportedZipToVault } from './exportedZipVault';
import { extractPhotoZipBuffer } from './nativeStorage';

export type PhotoExportScope =
  | 'all'
  | 'missing_or_new'
  | 'community_only'
  | 'grass'
  | 'tree'
  | 'medicinal'
  | 'legume'
  | 'weed'
  | 'climber_parasite'
  | 'fungi_algae_lichen';

export interface AdminPhotoExportProgress {
  status: 'idle' | 'running' | 'paused' | 'packing' | 'done' | 'cancelled' | 'error';
  scope: PhotoExportScope;
  packed: number;
  succeeded: number;
  skipped: number;
  total: number;
  currentSpeciesName: string;
  percent: number;
  message: string;
  zipFilename: string;
  hasBufferedFiles: boolean;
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
const EXPORTED_PHOTO_HISTORY_KEY = 'pench_exported_photo_ids_v1';

type ProgressListener = (progress: AdminPhotoExportProgress | null) => void;

function readExportedPhotoIds(): Set<string> {
  try {
    const raw = localStorage.getItem(EXPORTED_PHOTO_HISTORY_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveExportedPhotoIds(ids: Set<string>): void {
  try {
    localStorage.setItem(EXPORTED_PHOTO_HISTORY_KEY, JSON.stringify(Array.from(ids)));
  } catch {}
}

export function getExportedPhotoHistoryCount(): number {
  return readExportedPhotoIds().size;
}

export function clearExportedPhotoHistory(): void {
  try {
    localStorage.removeItem(EXPORTED_PHOTO_HISTORY_KEY);
  } catch {}
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Keep ObjectURL alive for 60s so large ZIP downloads never abort mid-save
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function fetchImageBlobWithProxyFallback(url: string): Promise<Blob | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null;

  // 1. Check local IndexedDB offline image cache first (0ms, zero network errors)
  try {
    const cachedBlob = await dbService.getOfflineImageBlob(url);
    if (cachedBlob && cachedBlob.size > 512 && cachedBlob.type.startsWith('image/')) {
      return cachedBlob;
    }
  } catch {}

  // 2. Preview server proxy (guarantees clean CORS canvas draw for all botanical hosts)
  try {
    const proxied = await fetch(`/api/offline-image-proxy?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(14_000)
    });
    if (proxied.ok) {
      const blob = await proxied.blob();
      if (blob.size > 512 && blob.type.startsWith('image/')) {
        return blob;
      }
    }
  } catch {}

  // 3. Direct CORS fetch fallback (e.g., Wikimedia / iNaturalist CDN)
  try {
    const direct = await fetch(url, {
      mode: 'cors',
      signal: AbortSignal.timeout(12_000)
    });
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
      const timeout = setTimeout(() => reject(new Error('Image decode timeout')), 10_000);
      el.onload = () => {
        clearTimeout(timeout);
        resolve(el);
      };
      el.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('Image decode error'));
      };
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
    // Explicitly free canvas backing store immediately to keep RAM low
    canvas.width = 0;
    canvas.height = 0;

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

function filterSpeciesByScope(
  allTaxa: GrassSpecies[],
  scope: PhotoExportScope,
  exportedIds: Set<string>
): GrassSpecies[] {
  return allTaxa.filter((sp) => {
    if (scope === 'missing_or_new') {
      return !exportedIds.has(sp.id);
    }
    if (scope === 'community_only') {
      return Boolean(sp.addedByUserId || sp.createdAt || sp.isDynamicallyLoaded);
    }
    if (scope !== 'all') {
      return (sp.plantType || 'grass') === scope;
    }
    return true;
  });
}

// Persistent module-level singleton state so closing/re-rendering modals NEVER cancels exports
let activeController: AdminPhotoExportController | null = null;
let currentSnapshot: AdminPhotoExportProgress | null = null;
const listeners = new Set<ProgressListener>();

function emitSnapshot(snap: AdminPhotoExportProgress | null): void {
  currentSnapshot = snap;
  listeners.forEach((fn) => {
    try {
      fn(snap);
    } catch {}
  });
}

export function getAdminPhotoExportSnapshot(): AdminPhotoExportProgress | null {
  return currentSnapshot;
}

export function getActiveAdminPhotoExportController(): AdminPhotoExportController | null {
  return activeController;
}

export function subscribeAdminPhotoExport(listener: ProgressListener): () => void {
  listeners.add(listener);
  listener(currentSnapshot);
  return () => {
    listeners.delete(listener);
  };
}

export function startAdminPhotoZipExport(options: {
  speciesList?: GrassSpecies[];
  scope?: PhotoExportScope;
  maxCount?: number;
  onProgress?: (progress: AdminPhotoExportProgress) => void;
}): AdminPhotoExportController {
  // Cancel any prior run cleanly before starting a fresh run
  activeController?.cancel();

  const scope: PhotoExportScope = options.scope || 'all';
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;
  const exportedIds = readExportedPhotoIds();

  let targetTaxa = filterSpeciesByScope(allTaxa, scope, exportedIds);
  if (options.maxCount && options.maxCount > 0 && targetTaxa.length > options.maxCount) {
    targetTaxa = targetTaxa.slice(0, options.maxCount);
  }

  const isPartial = scope !== 'all' || Boolean(options.maxCount && options.maxCount > 0);
  const zipFilename = isPartial ? 'grass-hd-photos-update.zip' : 'grass-hd-photos-pack.zip';

  let paused = false;
  let cancelled = false;
  let resumeResolver: (() => void) | null = null;
  let packed = 0;
  let succeeded = 0;
  let skipped = 0;

  const zip = new JSZip();
  const manifestEntries: PhotoManifestEntry[] = [];
  const total = targetTaxa.length;

  const publish = (partial: Omit<AdminPhotoExportProgress, 'scope' | 'zipFilename' | 'hasBufferedFiles'>) => {
    const snap: AdminPhotoExportProgress = {
      ...partial,
      scope,
      zipFilename,
      hasBufferedFiles: manifestEntries.length > 0
    };
    emitSnapshot(snap);
    options.onProgress?.(snap);
  };

  const waitIfPaused = async () => {
    while (paused && !cancelled) {
      await new Promise<void>((resolve) => {
        resumeResolver = resolve;
      });
    }
  };

  const buildAndDownloadZip = async (): Promise<boolean> => {
    if (manifestEntries.length === 0) return false;
    try {
      const manifest = {
        generatedAt: new Date().toISOString(),
        mode: isPartial ? 'partial' : 'full',
        isPartialUpdate: isPartial,
        scope,
        maxWidthPx: MAX_WIDTH_PX,
        jpegQuality: JPEG_QUALITY,
        totalFiles: manifestEntries.length,
        files: manifestEntries
      };
      zip.file('photo-manifest.json', JSON.stringify(manifest, null, 2));
      // STORE mode: JPEGs are already compressed; avoids massive DEFLATE RAM spikes & browser crashes
      const zipBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'STORE'
      });
      if (!zipBlob || zipBlob.size < 100) {
        throw new Error('Generated photo ZIP was unexpectedly empty.');
      }
      // 1. Permanently store finished ZIP in the app's IndexedDB ZIP Vault (export once only!)
      const vaultSlot = isPartial ? 'photos_update' : 'photos_full';
      await saveExportedZipToVault(vaultSlot, zipBlob, manifestEntries.length).catch(() => {});
      // 2. Auto-install into the app's offline photo pack immediately so it is ready offline
      try {
        const ab = await zipBlob.arrayBuffer();
        await extractPhotoZipBuffer(ab, `vault://${zipFilename}`, undefined, {
          isPartialUpdate: isPartial
        });
      } catch {}
      // 3. Also download a local copy to the computer
      triggerBlobDownload(zipBlob, zipFilename);
      saveExportedPhotoIds(exportedIds);
      return true;
    } catch (err: any) {
      publish({
        status: 'error',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: '',
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `ZIP packing error: ${err?.message || 'Memory limit — try a smaller partial batch.'}`
      });
      return false;
    }
  };

  const run = async () => {
    if (!isAdminWebPreviewMode()) {
      publish({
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

    if (total === 0) {
      publish({
        status: 'done',
        packed: 0,
        succeeded: 0,
        skipped: 0,
        total: 0,
        currentSpeciesName: '',
        percent: 100,
        message:
          scope === 'missing_or_new'
            ? 'All species photos are already exported! Switch scope to All or reset history to re-export.'
            : 'No matching species found for this filter.'
      });
      return;
    }

    const extraCurated = await loadOptionalCuratedJson();

    for (const sp of targetTaxa) {
      if (cancelled) break;
      await waitIfPaused();
      if (cancelled) break;

      const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      const fileName = `${safeId}.jpg`;

      publish({
        status: paused ? 'paused' : 'running',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: sp.marathiName,
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `${packed + 1}/${total} · ${sp.marathiName} (${succeeded} packed)`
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
        if (cancelled) break;
        const blob = await fetchImageBlobWithProxyFallback(candidateUrl);
        if (!blob) continue;
        const optimized = await optimizeBlobOnCanvas(blob);
        if (optimized) {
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
          exportedIds.add(sp.id);
          succeeded += 1;
          written = true;
          break;
        }

        // Raw fallback when canvas decoding fails (e.g., unusual WebP/PNG encoding) so valid photos are never dropped
        if (blob.size > 512 && blob.size < 5 * 1024 * 1024) {
          const rawBytes = new Uint8Array(await blob.arrayBuffer());
          const mime = (blob.type || '').toLowerCase();
          const fallbackExt = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
          const rawFileName = `${safeId}.${fallbackExt}`;
          zip.file(rawFileName, rawBytes);
          manifestEntries.push({
            speciesId: sp.id,
            scientificName: sp.scientificName,
            marathiName: sp.marathiName,
            fileName: rawFileName,
            width: 0,
            height: 0,
            bytes: rawBytes.byteLength,
            sourceUrl: candidateUrl
          });
          exportedIds.add(sp.id);
          succeeded += 1;
          written = true;
          break;
        }
      }

      if (!written) {
        skipped += 1;
      }
      packed += 1;
      // Yield briefly to keep UI responsive
      await new Promise((r) => setTimeout(r, 20));
    }

    if (cancelled) {
      publish({
        status: 'cancelled',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: '',
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `Stopped at ${packed}/${total} (${succeeded} HD photos ready — tap Partial to save).`
      });
      return;
    }

    publish({
      status: 'packing',
      packed,
      succeeded,
      skipped,
      total,
      currentSpeciesName: '',
      percent: 98,
      message: `Packing ${succeeded} HD photos into ${zipFilename}...`
    });

    const downloaded = await buildAndDownloadZip();
    publish({
      status: downloaded ? 'done' : 'error',
      packed,
      succeeded,
      skipped,
      total,
      currentSpeciesName: '',
      percent: 100,
      message: downloaded
        ? `Saved in App & Downloaded ${zipFilename} (${succeeded} HD photos, ${skipped} skipped).`
        : 'No photos could be packed.'
    });
  };

  const controller: AdminPhotoExportController = {
    pause: () => {
      paused = true;
      publish({
        status: 'paused',
        packed,
        succeeded,
        skipped,
        total,
        currentSpeciesName: '',
        percent: Math.round((packed / Math.max(1, total)) * 100),
        message: `Paused (${succeeded} HD photos buffered — Resume or download Partial ZIP).`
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

  activeController = controller;
  void run();
  return controller;
}
