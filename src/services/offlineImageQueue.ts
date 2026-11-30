/**
 * Pre-fetch Offline Image Queue (Bandwidth-Aware Progressive Image Engine)
 *
 * 1. Detects offline status and low-bandwidth connections (Network Information API:
 *    saveData, slow-2g, 2g, 3g, downlink < 1.5 Mbps, or user Data Saver toggle).
 * 2. Background Pre-fetch Queue silently downloads & compresses lightweight micro-thumbnails
 *    (~4 KB, 180px JPEG) for ALL species into IndexedDB (`thumb::<speciesId>`) so every
 *    species card has a crisp visual thumbnail offline with tiny storage footprint.
 * 3. In low-bandwidth or offline mode, list views render cached blobs or placeholder
 *    thumbnails without firing heavy remote full-resolution downloads.
 * 4. When the user selects a specific species, `prioritizeSpeciesFullRes()` pauses the
 *    background queue briefly, progressively fetches the full-resolution image, stores it
 *    permanently in IndexedDB (`offline_image_blobs`), and resolves it for 0ms offline viewing.
 */

import { GrassPhoto, GrassSpecies } from '../types';
import { dbService } from './db';
import { offlineCacheService } from './offlineCacheService';
import {
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies
} from '../data/speciesPhotoIndex';

export type NetworkBandwidthMode = 'offline' | 'low-bandwidth' | 'fast';

export interface OfflineImageQueueSnapshot {
  networkMode: NetworkBandwidthMode;
  manualLowBandwidth: boolean;
  effectiveType: string;
  downlinkMbps: number | null;
  saveData: boolean;
  totalSpecies: number;
  prefetchedThumbsCount: number;
  fullResCachedCount: number;
  queuedCount: number;
  isPrefetching: boolean;
  activeFullResSpeciesId: string | null;
}

type QueueListener = (snap: OfflineImageQueueSnapshot) => void;

const LOW_BANDWIDTH_MANUAL_KEY = 'pench_low_bandwidth_mode_v1';
const THUMB_KEY_PREFIX = 'thumb::';
const THUMB_MAX_DIM = 180;
const THUMB_QUALITY = 0.56;
const FULL_RES_MAX_DIM = 1080;
const FULL_RES_QUALITY = 0.82;

interface QueueTask {
  speciesId: string;
  candidateUrls: string[];
}

class OfflineImageQueueService {
  private listeners = new Set<QueueListener>();
  private thumbObjectUrlMap = new Map<string, string>();
  private prefetchedSpeciesIds = new Set<string>();
  private fullResSpeciesIds = new Set<string>();
  private queue: QueueTask[] = [];
  private isRunningQueue = false;
  private pausedForFullRes = false;
  private hasStartedForCatalog = false;
  private catalogRef: GrassSpecies[] = [];
  private cachedPhotosRef: GrassPhoto[] = [];

  private state: OfflineImageQueueSnapshot = {
    networkMode: 'fast',
    manualLowBandwidth: this.readManualLowBandwidth(),
    effectiveType: '4g',
    downlinkMbps: null,
    saveData: false,
    totalSpecies: 0,
    prefetchedThumbsCount: 0,
    fullResCachedCount: 0,
    queuedCount: 0,
    isPrefetching: false,
    activeFullResSpeciesId: null
  };

  constructor() {
    this.refreshNetworkStatus(false);
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.refreshNetworkStatus(true);
        if (this.queue.length > 0 && !this.isRunningQueue) {
          void this.drainQueue();
        }
      });
      window.addEventListener('offline', () => {
        this.refreshNetworkStatus(true);
      });
      const conn = this.getNavigatorConnection();
      if (conn && typeof conn.addEventListener === 'function') {
        conn.addEventListener('change', () => this.refreshNetworkStatus(true));
      }
    }
  }

  private getNavigatorConnection(): any {
    if (typeof navigator === 'undefined') return null;
    return (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection || null;
  }

  private readManualLowBandwidth(): boolean {
    try {
      return localStorage.getItem(LOW_BANDWIDTH_MANUAL_KEY) === 'true';
    } catch {
      return false;
    }
  }

  public setManualLowBandwidth(enabled: boolean) {
    try {
      localStorage.setItem(LOW_BANDWIDTH_MANUAL_KEY, String(enabled));
    } catch {}
    this.state = { ...this.state, manualLowBandwidth: enabled };
    this.refreshNetworkStatus(true);
  }

  public refreshNetworkStatus(shouldEmit = true): NetworkBandwidthMode {
    const offlineOnly =
      typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine && !offlineOnly : true;

    const conn = this.getNavigatorConnection();
    const effectiveType = String(conn?.effectiveType || (isOnline ? '4g' : 'none')).toLowerCase();
    const downlinkMbps = typeof conn?.downlink === 'number' ? conn.downlink : null;
    const saveData = Boolean(conn?.saveData);

    let mode: NetworkBandwidthMode = 'fast';
    if (!isOnline) {
      mode = 'offline';
    } else if (
      this.state.manualLowBandwidth ||
      saveData ||
      effectiveType === 'slow-2g' ||
      effectiveType === '2g' ||
      effectiveType === '3g' ||
      (downlinkMbps !== null && downlinkMbps > 0 && downlinkMbps < 1.5)
    ) {
      mode = 'low-bandwidth';
    }

    this.state = {
      ...this.state,
      networkMode: mode,
      effectiveType,
      downlinkMbps,
      saveData
    };
    if (shouldEmit) this.emit();
    return mode;
  }

  public getSnapshot(): OfflineImageQueueSnapshot {
    return { ...this.state };
  }

  public subscribe(fn: QueueListener): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch {}
    });
  }

  private updateState(partial: Partial<OfflineImageQueueSnapshot>) {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  public getThumbKey(speciesId: string): string {
    return `${THUMB_KEY_PREFIX}${speciesId}`;
  }

  public getPlaceholderThumbUrlSync(speciesId: string): string | null {
    return this.thumbObjectUrlMap.get(speciesId) || null;
  }

  public async readPlaceholderThumbUrl(speciesId: string): Promise<string | null> {
    if (!speciesId) return null;
    const sync = this.thumbObjectUrlMap.get(speciesId);
    if (sync) return sync;
    try {
      const blob = await dbService.getOfflineImageBlob(this.getThumbKey(speciesId));
      if (blob && blob.size > 100) {
        const objUrl = URL.createObjectURL(blob);
        this.thumbObjectUrlMap.set(speciesId, objUrl);
        this.prefetchedSpeciesIds.add(speciesId);
        return objUrl;
      }
    } catch {}
    return null;
  }

  public isLowBandwidthOrOffline(): boolean {
    const mode = this.refreshNetworkStatus(false);
    return mode === 'offline' || mode === 'low-bandwidth';
  }

  private buildCandidateUrlsForSpecies(sp: GrassSpecies, cachedPhotos: GrassPhoto[]): string[] {
    const urls: string[] = [];
    const seen = new Set<string>();
    const push = (u?: string) => {
      if (!u || !u.startsWith('http') || dbService.isBadOrBrokenImageUrl(u, sp.id)) return;
      const norm = u.split('?')[0].trim();
      if (!norm || seen.has(norm)) return;
      seen.add(norm);
      urls.push(u);
    };

    const spCached = cachedPhotos.filter((p) => p.speciesId === sp.id);
    for (const p of spCached) {
      push(p.thumbnailUrl || p.url);
      push(p.url);
    }

    const curated = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
    if (curated) {
      push(curated.thumbnailUrl || curated.photoUrl);
      push(curated.photoUrl);
    }

    const gal = getCuratedPhotoGalleryForSpecies(sp.id, sp.scientificName);
    for (const g of gal.slice(0, 2)) {
      push(g.thumbnailUrl || g.photoUrl);
    }

    push(sp.defaultPhotoUrl);
    return urls.slice(0, 4);
  }

  private async fetchImageBlobWithProxyFallback(url: string, timeoutMs = 9000): Promise<Blob | null> {
    const tryFetch = async (target: string): Promise<Blob | null> => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const resp = await fetch(target, {
          signal: ctrl.signal,
          referrerPolicy: 'no-referrer'
        });
        if (!resp.ok) return null;
        const ct = (resp.headers.get('content-type') || '').toLowerCase();
        if (ct && !ct.startsWith('image/') && !ct.includes('octet-stream')) return null;
        const blob = await resp.blob();
        return blob && blob.size > 200 ? blob : null;
      } catch {
        return null;
      } finally {
        clearTimeout(timer);
      }
    };

    // Prefer same-origin proxy for reliable CORS canvas downscaling & IndexedDB storage
    if (url.startsWith('https://')) {
      const proxied = await tryFetch(`/api/offline-image-proxy?url=${encodeURIComponent(url)}`);
      if (proxied) return proxied;
    }
    return tryFetch(url);
  }

  private async compressBlobViaCanvas(
    blob: Blob,
    maxDim: number,
    quality: number
  ): Promise<Blob> {
    if (typeof document === 'undefined') return blob;
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const w = img.naturalWidth || maxDim;
          const h = img.naturalHeight || maxDim;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          const tw = Math.max(1, Math.round(w * scale));
          const th = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objUrl);
            resolve(blob);
            return;
          }
          ctx.drawImage(img, 0, 0, tw, th);
          canvas.toBlob(
            (out) => {
              URL.revokeObjectURL(objUrl);
              resolve(out && out.size > 150 ? out : blob);
            },
            'image/jpeg',
            quality
          );
        } catch {
          URL.revokeObjectURL(objUrl);
          resolve(blob);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(blob);
      };
      img.src = objUrl;
    });
  }

  /**
   * Starts the polite background Pre-fetch Offline Image Queue for all species.
   * Hydrates existing IndexedDB thumbnails first (0 network), then downloads missing
   * tiny placeholder thumbnails (~4 KB each) in small background batches when online.
   */
  public async startBackgroundThumbnailQueue(
    allSpecies: GrassSpecies[],
    cachedPhotos: GrassPhoto[]
  ): Promise<void> {
    this.catalogRef = allSpecies;
    this.cachedPhotosRef = cachedPhotos;
    if (this.hasStartedForCatalog && allSpecies.length === this.state.totalSpecies) {
      return;
    }
    this.hasStartedForCatalog = true;

    const missingTasks: QueueTask[] = [];
    for (const sp of allSpecies) {
      const thumbKey = this.getThumbKey(sp.id);
      const existingThumb = await dbService.getOfflineImageBlob(thumbKey).catch(() => null);
      if (existingThumb && existingThumb.size > 100) {
        this.prefetchedSpeciesIds.add(sp.id);
        if (!this.thumbObjectUrlMap.has(sp.id)) {
          this.thumbObjectUrlMap.set(sp.id, URL.createObjectURL(existingThumb));
        }
        continue;
      }

      // If full-res primary image is already cached in IndexedDB, count as offline-ready immediately!
      const candidateUrls = this.buildCandidateUrlsForSpecies(sp, cachedPhotos);
      const primary = candidateUrls[0];
      if (primary) {
        const cachedFull =
          offlineCacheService.getCachedUrlSync(primary) ||
          dbService.getCachedObjectUrlSync(primary);
        if (cachedFull) {
          this.prefetchedSpeciesIds.add(sp.id);
          this.fullResSpeciesIds.add(sp.id);
          this.thumbObjectUrlMap.set(sp.id, cachedFull);
          continue;
        }
        missingTasks.push({ speciesId: sp.id, candidateUrls });
      }
    }

    this.queue = missingTasks;
    this.updateState({
      totalSpecies: allSpecies.length,
      prefetchedThumbsCount: this.prefetchedSpeciesIds.size,
      fullResCachedCount: this.fullResSpeciesIds.size,
      queuedCount: this.queue.length
    });

    if (this.queue.length > 0 && this.refreshNetworkStatus(false) !== 'offline') {
      void this.drainQueue();
    }
  }

  private async drainQueue(): Promise<void> {
    if (this.isRunningQueue) return;
    this.isRunningQueue = true;
    this.updateState({ isPrefetching: true });

    try {
      while (this.queue.length > 0) {
        const mode = this.refreshNetworkStatus(false);
        if (mode === 'offline') break;

        // Pause gently while user's selected species is progressively loading full-res
        if (this.pausedForFullRes) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }

        // Low-bandwidth uses single polite worker + gentle delay; fast Wi-Fi uses 3 workers
        const batchSize = mode === 'low-bandwidth' ? 1 : 3;
        const batch = this.queue.splice(0, batchSize);

        await Promise.all(
          batch.map(async (task) => {
            if (this.prefetchedSpeciesIds.has(task.speciesId)) return;
            for (const url of task.candidateUrls) {
              const raw = await this.fetchImageBlobWithProxyFallback(url, 8000);
              if (!raw) continue;
              const tinyThumb = await this.compressBlobViaCanvas(raw, THUMB_MAX_DIM, THUMB_QUALITY);
              await dbService.saveOfflineImageBlob(this.getThumbKey(task.speciesId), tinyThumb).catch(() => {});
              const objUrl = URL.createObjectURL(tinyThumb);
              this.thumbObjectUrlMap.set(task.speciesId, objUrl);
              this.prefetchedSpeciesIds.add(task.speciesId);
              break;
            }
          })
        );

        this.updateState({
          prefetchedThumbsCount: this.prefetchedSpeciesIds.size,
          queuedCount: this.queue.length
        });

        await new Promise((r) => setTimeout(r, mode === 'low-bandwidth' ? 400 : 120));
      }
    } finally {
      this.isRunningQueue = false;
      this.updateState({
        isPrefetching: false,
        queuedCount: this.queue.length,
        prefetchedThumbsCount: this.prefetchedSpeciesIds.size
      });
    }
  }

  /**
   * Called ONLY when the user selects a specific species (SpeciesDetail).
   * Temporarily pauses background thumbnail fetching so 100% of available bandwidth
   * progressively downloads & caches the full-resolution image(s) permanently into IndexedDB!
   */
  public async prioritizeSpeciesFullRes(
    speciesId: string,
    fullResUrls: string[]
  ): Promise<string | null> {
    if (!speciesId || !fullResUrls.length) return null;

    const validUrls = fullResUrls.filter(
      (u) => u && u.startsWith('http') && !dbService.isBadOrBrokenImageUrl(u, speciesId)
    );
    if (validUrls.length === 0) return null;

    // 1. Check if full-resolution version is already stored locally in IndexedDB/CacheStorage (0ms offline!)
    for (const url of validUrls) {
      const local = await offlineCacheService.readImageObjectUrl(url);
      if (local) {
        this.fullResSpeciesIds.add(speciesId);
        this.updateState({ fullResCachedCount: this.fullResSpeciesIds.size });
        return local;
      }
    }

    // 2. If offline, return the prefetched offline placeholder thumbnail immediately (never fail!)
    if (this.refreshNetworkStatus(false) === 'offline') {
      return this.readPlaceholderThumbUrl(speciesId);
    }

    // 3. Online (fast or low-bandwidth): Pause background queue and progressively download full-res for this selected species!
    this.pausedForFullRes = true;
    this.updateState({ activeFullResSpeciesId: speciesId });

    try {
      for (const url of validUrls.slice(0, 3)) {
        const raw = await this.fetchImageBlobWithProxyFallback(url, 12000);
        if (!raw) continue;

        const fullBlob = await this.compressBlobViaCanvas(raw, FULL_RES_MAX_DIM, FULL_RES_QUALITY);
        await dbService.saveOfflineImageBlob(url, fullBlob).catch(() => {});

        // Also store/update micro-thumbnail so SpeciesList card gets a crisp real thumbnail offline!
        if (!this.prefetchedSpeciesIds.has(speciesId)) {
          const tinyThumb = await this.compressBlobViaCanvas(raw, THUMB_MAX_DIM, THUMB_QUALITY);
          await dbService.saveOfflineImageBlob(this.getThumbKey(speciesId), tinyThumb).catch(() => {});
          this.thumbObjectUrlMap.set(speciesId, URL.createObjectURL(tinyThumb));
          this.prefetchedSpeciesIds.add(speciesId);
        }

        const objUrl = (await offlineCacheService.readImageObjectUrl(url)) || URL.createObjectURL(fullBlob);
        this.fullResSpeciesIds.add(speciesId);
        this.updateState({
          fullResCachedCount: this.fullResSpeciesIds.size,
          prefetchedThumbsCount: this.prefetchedSpeciesIds.size
        });
        return objUrl;
      }
      return this.readPlaceholderThumbUrl(speciesId);
    } finally {
      this.pausedForFullRes = false;
      this.updateState({ activeFullResSpeciesId: null });
      if (this.queue.length > 0 && !this.isRunningQueue && this.refreshNetworkStatus(false) !== 'offline') {
        void this.drainQueue();
      }
    }
  }

  /**
   * Manually trigger or resume background pre-fetching of all remaining species thumbnails.
   */
  public resumePrefetchQueue() {
    if (this.queue.length === 0 && this.catalogRef.length > 0) {
      this.hasStartedForCatalog = false;
      void this.startBackgroundThumbnailQueue(this.catalogRef, this.cachedPhotosRef);
      return;
    }
    if (!this.isRunningQueue && this.refreshNetworkStatus(false) !== 'offline') {
      void this.drainQueue();
    }
  }
}

export const offlineImageQueue = new OfflineImageQueueService();
