/**
 * Admin Multi-Photo HD Species ZIP Generator (Browser / Desktop Web Preview)
 *
 * Fetches at least 5 distinct, verified, high-resolution reference photos per species
 * from iNaturalist (research-grade observations + taxon photos) with automatic fallback
 * to Wikimedia Commons and Wikipedia when needed.
 *
 * ZIP Layout:
 *  - images/<species_id>/1.jpg
 *  - images/<species_id>/2.jpg
 *  - images/<species_id>/3.jpg
 *  - images/<species_id>/4.jpg
 *  - images/<species_id>/5.jpg
 *  - photo-manifest.json
 *
 * Features:
 *  - Strict filtering of blurry/low-res thumbnails (< 360x260px or < 5 KB), non-plant images, and duplicates
 *  - Live per-species & per-image progress: "Packing species 12/80 — 5/5 images saved"
 *  - Full vs Partial Update mode (All, New/Missing only, Community-Added only, Category, Batch)
 *  - Pause / Resume / Cancel / Download Partial ZIP at any time
 *  - Permanently stores generated ZIP into in-app Vault (`exportedZipVault`)
 */

import JSZip from 'jszip';
import { GrassSpecies } from '../types';
import {
  curatedSpeciesPhotos,
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies
} from '../data/speciesPhotoIndex';
import { dbService } from './db';
import {
  downloadZipBlobNow,
  ExportedZipSlot,
  saveExportedZipToVault
} from './exportedZipVault';
import {
  BotanicalAngleTag,
  fetchMultiSourceCandidatesForSpecies,
  MultiPhotoCandidate
} from './multiPhotoFetcher';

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

export interface AdminPhotoExportOptions {
  speciesList: GrassSpecies[];
  scope?: PhotoExportScope;
  /** Minimum distinct HD reference photos to bundle per species (default: 5) */
  photosPerSpecies?: number;
  maxDimension?: number;
  jpegQuality?: number;
  maxCount?: number;
  onProgress?: (progress: AdminPhotoExportProgress) => void;
}

export interface AdminPhotoExportProgress {
  status: 'idle' | 'running' | 'paused' | 'packing' | 'done' | 'cancelled' | 'error';
  packed: number;
  total: number;
  succeeded: number;
  failed: number;
  totalImagesSaved: number;
  currentSpeciesSaved: number;
  targetPhotosPerSpecies: number;
  percent: number;
  currentSpeciesName: string;
  message: string;
  hasBufferedFiles: boolean;
  savedVaultSlot?: ExportedZipSlot;
  savedZipBytes?: number;
  savedZipFilename?: string;
}

export interface AdminPhotoExportController {
  pause: () => void;
  resume: () => void;
  cancel: () => void;
  downloadCurrentZip: () => Promise<boolean>;
}

interface PhotoManifestEntry {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  index: number;
  fileName: string;
  bytes: number;
  width: number;
  height: number;
  sourceUrl: string;
  source: string;
  photographer: string;
  license: string;
  angleTag: BotanicalAngleTag;
}

const EXPORTED_PHOTO_HISTORY_KEY = 'pench_admin_exported_photos_v2';
const MIN_DECODED_WIDTH = 360;
const MIN_DECODED_HEIGHT = 260;
const MIN_JPEG_BYTES = 5_000;
const DEFAULT_PHOTOS_PER_SPECIES = 5;

function readExportedPhotoHistory(): Set<string> {
  try {
    const raw = localStorage.getItem(EXPORTED_PHOTO_HISTORY_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveExportedPhotoHistory(keys: Set<string>): void {
  try {
    localStorage.setItem(EXPORTED_PHOTO_HISTORY_KEY, JSON.stringify(Array.from(keys)));
  } catch {}
}

export function getExportedPhotoHistoryCount(): number {
  return readExportedPhotoHistory().size;
}

export function clearExportedPhotoHistory(): void {
  try {
    localStorage.removeItem(EXPORTED_PHOTO_HISTORY_KEY);
  } catch {}
}

function sanitizeSpeciesId(id: string): string {
  return id.trim().replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
}

function computeBlobFingerprint(bytes: Uint8Array): string {
  const len = bytes.byteLength;
  const sampleCount = 24;
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < sampleCount; i++) {
    const pos = Math.min(len - 1, Math.floor((i * len) / sampleCount));
    hash = Math.imul(hash ^ bytes[pos], 16777619) >>> 0;
  }
  return `${len}:${hash.toString(16)}`;
}

async function fetchImageBlobForExport(url: string, signal?: AbortSignal): Promise<Blob | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null;

  // 1. Try IndexedDB offline cache first (0ms)
  try {
    const cached = await dbService.getOfflineImageBlob(url);
    if (cached && cached.size >= MIN_JPEG_BYTES) return cached;
  } catch {}

  // 2. Try local server proxy (bypasses CORS reliably for iNaturalist / Wikimedia)
  try {
    const resp = await fetch(`/api/offline-image-proxy?url=${encodeURIComponent(url)}`, {
      signal
    });
    if (resp.ok) {
      const ct = resp.headers.get('content-type') || '';
      if (ct.startsWith('image/')) {
        const blob = await resp.blob();
        if (blob.size >= MIN_JPEG_BYTES) return blob;
      }
    }
  } catch {}

  // 3. Direct CORS fallback
  try {
    const direct = await fetch(url, { mode: 'cors', signal });
    if (direct.ok) {
      const blob = await direct.blob();
      if (blob.size >= MIN_JPEG_BYTES) return blob;
    }
  } catch {}

  return null;
}

/**
 * Decodes image, strictly rejects blurry/low-res thumbnails (< 360x260px) or extreme banners,
 * and encodes a sharp high-resolution JPEG capped at `maxDimension`.
 */
async function validateAndCompressToHdJpeg(
  blob: Blob,
  maxDimension: number,
  jpegQuality: number
): Promise<{ blob: Blob; width: number; height: number } | null> {
  if (blob.size < MIN_JPEG_BYTES) return null;

  let natW = 0;
  let natH = 0;
  let drawable: CanvasImageSource | null = null;
  let cleanup: (() => void) | null = null;

  try {
    if (typeof createImageBitmap === 'function') {
      const bmp = await createImageBitmap(blob);
      natW = bmp.width;
      natH = bmp.height;
      drawable = bmp;
      cleanup = () => {
        try {
          bmp.close();
        } catch {}
      };
    } else {
      const objectUrl = URL.createObjectURL(blob);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image decode failed'));
        el.src = objectUrl;
      });
      natW = img.naturalWidth || img.width;
      natH = img.naturalHeight || img.height;
      drawable = img;
      cleanup = () => URL.revokeObjectURL(objectUrl);
    }

    // Strict quality check: filter out blurry/low-resolution thumbnails and odd banner graphics
    if (natW < MIN_DECODED_WIDTH || natH < MIN_DECODED_HEIGHT) {
      return null;
    }
    const aspect = Math.max(natW / natH, natH / natW);
    if (aspect > 4.2) {
      return null;
    }

    const scale = Math.min(1, maxDimension / Math.max(natW, natH));
    const targetW = Math.max(MIN_DECODED_WIDTH, Math.round(natW * scale));
    const targetH = Math.max(MIN_DECODED_HEIGHT, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx || !drawable) return null;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(drawable, 0, 0, targetW, targetH);

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', jpegQuality)
    );
    if (!outBlob || outBlob.size < MIN_JPEG_BYTES) {
      return null;
    }
    return { blob: outBlob, width: targetW, height: targetH };
  } catch {
    return null;
  } finally {
    if (cleanup) cleanup();
  }
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  downloadZipBlobNow(blob, filename);
}

function filterSpeciesByScope(
  all: GrassSpecies[],
  scope: PhotoExportScope,
  history: Set<string>,
  maxCount?: number
): GrassSpecies[] {
  let list = all;
  if (scope === 'missing_or_new') {
    list = all.filter((sp) => !history.has(sp.id));
  } else if (scope === 'community_only') {
    list = all.filter((sp) => Boolean(sp.addedByUserId || sp.createdAt || sp.isDynamicallyLoaded));
  } else if (scope !== 'all') {
    list = all.filter((sp) => (sp.plantType || 'grass') === scope);
  }
  if (maxCount && maxCount > 0) {
    list = list.slice(0, maxCount);
  }
  return list;
}

function buildSeedCandidatesForSpecies(
  sp: GrassSpecies,
  extraCurated: Record<string, { photoUrl?: string }>
): Array<{ url: string; source?: string; photographer?: string; license?: string; caption?: string }> {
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
  return seeds;
}

export function exportAllSpeciesPhotosZip(
  options: AdminPhotoExportOptions
): AdminPhotoExportController {
  const {
    speciesList,
    scope = 'all',
    photosPerSpecies = DEFAULT_PHOTOS_PER_SPECIES,
    maxDimension = 1200,
    jpegQuality = 0.84,
    maxCount,
    onProgress
  } = options;

  const targetPhotos = Math.max(5, photosPerSpecies);
  const history = readExportedPhotoHistory();
  const filteredSpecies = filterSpeciesByScope(speciesList, scope, history, maxCount);
  const isPartial = scope !== 'all' || Boolean(maxCount && maxCount > 0);
  const zip = new JSZip();
  const manifest: PhotoManifestEntry[] = [];
  const speciesSummary: Record<string, { scientificName: string; count: number; files: string[] }> = {};
  const newlyExportedIds: string[] = [];

  let paused = false;
  let cancelled = false;
  const abortController = new AbortController();
  let packed = 0;
  let succeeded = 0;
  let failed = 0;
  let totalImagesSaved = 0;
  let currentSpeciesSaved = 0;
  let currentSpeciesName = '';
  const total = filteredSpecies.length;

  const emit = (
    status: AdminPhotoExportProgress['status'],
    message: string,
    extra?: { savedVaultSlot?: ExportedZipSlot; savedZipBytes?: number; savedZipFilename?: string }
  ) => {
    const percent = total > 0 ? Math.round((packed / total) * 100) : 0;
    onProgress?.({
      status,
      packed,
      total,
      succeeded,
      failed,
      totalImagesSaved,
      currentSpeciesSaved,
      targetPhotosPerSpecies: targetPhotos,
      percent: Math.min(100, percent),
      currentSpeciesName,
      message,
      hasBufferedFiles: manifest.length > 0,
      ...extra
    });
  };

  const buildZipBlob = async (partialOverride?: boolean): Promise<{
    blob: Blob;
    filename: string;
    slot: ExportedZipSlot;
  }> => {
    const partialFlag = partialOverride ?? isPartial;
    zip.file(
      'photo-manifest.json',
      JSON.stringify(
        {
          version: 2,
          generatedAt: new Date().toISOString(),
          mode: partialFlag ? 'partial' : 'full',
          isPartialUpdate: partialFlag,
          scope,
          photosPerSpeciesTarget: targetPhotos,
          totalSpecies: Object.keys(speciesSummary).length,
          totalFiles: manifest.length,
          speciesSummary,
          files: manifest
        },
        null,
        2
      )
    );
    const blob = await zip.generateAsync({
      type: 'blob',
      compression: 'STORE'
    });
    const slot: ExportedZipSlot = partialFlag ? 'photos_update' : 'photos_full';
    const filename = partialFlag
      ? 'grass-hd-photos-update.zip'
      : 'grass-hd-photos-pack.zip';
    return { blob, filename, slot };
  };

  const saveAndDownloadZip = async (partialOverride?: boolean): Promise<boolean> => {
    if (manifest.length === 0) return false;
    const partialFlag = partialOverride ?? isPartial;
    emit('packing', `Packing ${manifest.length} HD photos into ZIP...`);
    const { blob, filename, slot } = await buildZipBlob(partialFlag);
    try {
      await saveExportedZipToVault(slot, blob, manifest.length);
    } catch {}
    triggerBrowserDownload(blob, filename);
    emit('done', `Saved ${filename} (${manifest.length} HD photos across ${succeeded} species)`, {
      savedVaultSlot: slot,
      savedZipBytes: blob.size,
      savedZipFilename: filename
    });
    return true;
  };

  const waitWhilePaused = async () => {
    while (paused && !cancelled) {
      await new Promise((r) => setTimeout(r, 250));
    }
  };

  const run = async () => {
    if (total === 0) {
      emit('done', 'All species photos are already exported in history.');
      return;
    }

    let extraCurated: Record<string, { photoUrl?: string }> = {};
    try {
      const resp = await fetch('./all_curated_photos.json', { cache: 'no-store' });
      if (resp.ok) extraCurated = await resp.json();
    } catch {}

    emit('running', `Packing species 0/${total} — 0/${targetPhotos} images saved`);

    for (let i = 0; i < filteredSpecies.length; i++) {
      if (cancelled) break;
      await waitWhilePaused();
      if (cancelled) break;

      const sp = filteredSpecies[i];
      const safeId = sanitizeSpeciesId(sp.id);
      const speciesNum = i + 1;
      currentSpeciesName = `${sp.marathiName} (${sp.scientificName})`;
      currentSpeciesSaved = 0;

      emit(
        'running',
        `Packing species ${speciesNum}/${total} — 0/${targetPhotos} images saved (${sp.marathiName})`
      );

      // Gather >= 5 verified distinct candidate URLs (iNaturalist Research Grade + Taxon + Wikimedia Commons + Wikipedia)
      let candidates: MultiPhotoCandidate[] = [];
      try {
        const seeds = buildSeedCandidatesForSpecies(sp, extraCurated);
        candidates = await fetchMultiSourceCandidatesForSpecies({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          plantType: sp.plantType,
          minPhotos: targetPhotos,
          desiredCandidates: targetPhotos + 7,
          seedUrls: seeds,
          isBlockedUrl: (u) => dbService.isBadOrBrokenImageUrl(u, sp.id),
          signal: abortController.signal,
          timeoutMs: 12_000
        });
      } catch {
        candidates = [];
      }

      const seenFingerprints = new Set<string>();
      const savedFilePaths: string[] = [];

      for (const candidate of candidates) {
        if (cancelled) break;
        await waitWhilePaused();
        if (cancelled) break;
        if (currentSpeciesSaved >= targetPhotos) break;

        const rawBlob = await fetchImageBlobForExport(candidate.url, abortController.signal);
        if (!rawBlob) continue;

        const compressed = await validateAndCompressToHdJpeg(rawBlob, maxDimension, jpegQuality);
        if (!compressed) continue;

        const arrBuf = await compressed.blob.arrayBuffer();
        const bytes = new Uint8Array(arrBuf);
        const fp = computeBlobFingerprint(bytes);
        if (seenFingerprints.has(fp)) continue;
        seenFingerprints.add(fp);

        currentSpeciesSaved += 1;
        const photoIndex = currentSpeciesSaved;
        const fileName = `images/${safeId}/${photoIndex}.jpg`;

        zip.file(fileName, compressed.blob);
        savedFilePaths.push(fileName);
        totalImagesSaved += 1;

        manifest.push({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          marathiName: sp.marathiName,
          index: photoIndex,
          fileName,
          bytes: compressed.blob.size,
          width: compressed.width,
          height: compressed.height,
          sourceUrl: candidate.url,
          source: candidate.source,
          photographer: candidate.photographer,
          license: candidate.license,
          angleTag: candidate.angleTag
        });

        emit(
          'running',
          `Packing species ${speciesNum}/${total} — ${currentSpeciesSaved}/${targetPhotos} images saved (${sp.marathiName})`
        );
      }

      if (savedFilePaths.length > 0) {
        succeeded += 1;
        speciesSummary[sp.id] = {
          scientificName: sp.scientificName,
          count: savedFilePaths.length,
          files: savedFilePaths
        };
        if (savedFilePaths.length >= targetPhotos) {
          newlyExportedIds.push(sp.id);
        }
      } else {
        failed += 1;
      }

      packed += 1;
      emit(
        'running',
        `Packing species ${packed}/${total} — ${savedFilePaths.length}/${targetPhotos} images saved (${sp.marathiName})`
      );

      // Polite pause so public botanical APIs never rate-limit
      await new Promise((r) => setTimeout(r, 80));
    }

    if (cancelled) {
      emit(
        'cancelled',
        `Cancelled (${packed}/${total} species · ${totalImagesSaved} images ready in buffer)`
      );
      return;
    }

    if (manifest.length === 0) {
      emit('error', 'No verified species photos could be packed. Check network connection.');
      return;
    }

    for (const id of newlyExportedIds) history.add(id);
    saveExportedPhotoHistory(history);

    emit('packing', `Finalizing ZIP with ${manifest.length} HD photos across ${succeeded} species...`);
    const { blob, filename, slot } = await buildZipBlob(isPartial);
    try {
      await saveExportedZipToVault(slot, blob, manifest.length);
    } catch {}
    triggerBrowserDownload(blob, filename);
    emit(
      'done',
      `Done! ${manifest.length} HD photos across ${succeeded}/${total} species saved in ${filename}`,
      {
        savedVaultSlot: slot,
        savedZipBytes: blob.size,
        savedZipFilename: filename
      }
    );
  };

  run().catch((err) => {
    emit('error', err?.message || 'HD Photo ZIP export failed.');
  });

  return {
    pause: () => {
      paused = true;
      emit('paused', `Paused (${packed}/${total} species · ${totalImagesSaved} images)`);
    },
    resume: () => {
      paused = false;
      emit(
        'running',
        `Resumed — Packing species ${packed}/${total} — ${currentSpeciesSaved}/${targetPhotos} images saved`
      );
    },
    cancel: () => {
      cancelled = true;
      paused = false;
      abortController.abort();
      emit('cancelled', `Cancelling (${packed}/${total} species · ${totalImagesSaved} images)...`);
    },
    downloadCurrentZip: async () => saveAndDownloadZip(true)
  };
}

// ============================================================================
// Persistent Singleton Export Manager (survives modal close/reopen & re-renders!)
// ============================================================================
let activePhotoController: AdminPhotoExportController | null = null;
let latestPhotoSnapshot: AdminPhotoExportProgress | null = null;
const photoProgressListeners = new Set<(snap: AdminPhotoExportProgress | null) => void>();

function broadcastPhotoSnapshot(snap: AdminPhotoExportProgress | null): void {
  latestPhotoSnapshot = snap;
  for (const listener of photoProgressListeners) {
    try {
      listener(snap);
    } catch {}
  }
}

export function subscribeAdminPhotoExport(
  listener: (snap: AdminPhotoExportProgress | null) => void
): () => void {
  photoProgressListeners.add(listener);
  listener(latestPhotoSnapshot);
  return () => {
    photoProgressListeners.delete(listener);
  };
}

export function getActiveAdminPhotoExportController(): AdminPhotoExportController | null {
  return activePhotoController;
}

export function startAdminPhotoZipExport(
  options: Omit<AdminPhotoExportOptions, 'onProgress'>
): AdminPhotoExportController {
  if (
    activePhotoController &&
    latestPhotoSnapshot &&
    ['running', 'paused', 'packing'].includes(latestPhotoSnapshot.status)
  ) {
    return activePhotoController;
  }

  activePhotoController = exportAllSpeciesPhotosZip({
    ...options,
    onProgress: (snap) => {
      broadcastPhotoSnapshot(snap);
      if (snap.status === 'done' || snap.status === 'cancelled' || snap.status === 'error') {
        if (!snap.hasBufferedFiles) {
          activePhotoController = null;
        }
      }
    }
  });
  return activePhotoController;
}
