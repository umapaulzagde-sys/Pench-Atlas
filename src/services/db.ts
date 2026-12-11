/**
 * IndexedDB persistence layer for Grass Field Notebook PWA
 * Stores observations, cached species photos (blobs), drafts, dynamic species, monitor logs & settings.
 */

import { ObservationRecord, GrassPhoto, GrassSpecies, MonitorLog, AppSettings, ObservationDraft } from '../types';
import { sortPhotosByPriority } from '../data/speciesPhotoIndex';
import { isHerbariumOrDiagramAsset } from '../utils/photoQualityFilter';

const DB_NAME = 'GrassFieldNotebookDB';
const DB_VERSION = 5;
const BLOCKED_IMAGES_STORAGE_KEY = 'explicit_reported_bad_images_v1';
const LEGACY_BLOCKED_KEY = 'blocked_bad_image_urls_v1';
const UNBLOCK_MIGRATION_KEY = 'unblocked_transient_images_v2';
const BOTANICAL_AUDIT_CACHE_VERSION = 'pench_botanical_audit_v3';

export interface OfflineImageBlobRecord {
  url: string;
  blob: Blob;
  sizeBytes: number;
  contentType: string;
  savedAt: number;
}

class GrassDB {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private blobUrlMemoryCache = new Map<string, string>();

  constructor() {
    if (typeof localStorage !== 'undefined') {
      try {
        if (!localStorage.getItem(UNBLOCK_MIGRATION_KEY)) {
          localStorage.removeItem(LEGACY_BLOCKED_KEY);
          localStorage.setItem(UNBLOCK_MIGRATION_KEY, 'true');
        }
        if (!localStorage.getItem(BOTANICAL_AUDIT_CACHE_VERSION)) {
          const staleKeys: string[] = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (
              k &&
              (k.startsWith('pench_enc_wonders_v2_') ||
                k === 'pench_minisearch_species_index_v2' ||
                k === 'pench_minisearch_species_sig_v2' ||
                k === 'grass_field_offline_species_v3' ||
                k === 'offline_species_versions_v1')
            ) {
              staleKeys.push(k);
            }
          }
          for (const k of staleKeys) {
            localStorage.removeItem(k);
          }
          localStorage.setItem(BOTANICAL_AUDIT_CACHE_VERSION, 'true');
        }
      } catch {}
    }
  }

  getBlockedImageUrls(): string[] {
    try {
      const raw = localStorage.getItem(BLOCKED_IMAGES_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  isImageUrlBlocked(url?: string): boolean {
    if (!url) return true;
    const blocked = this.getBlockedImageUrls();
    return blocked.includes(url);
  }

  isBadOrBrokenImageUrl(url?: string, speciesId?: string): boolean {
    if (!url) return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    const lower = trimmed.toLowerCase();
    if (
      !lower.startsWith('https://') &&
      !lower.startsWith('data:image/jpeg') &&
      !lower.startsWith('data:image/png') &&
      !lower.startsWith('data:image/webp') &&
      !lower.startsWith('blob:') &&
      !lower.startsWith('native-photo://') &&
      !lower.startsWith('capacitor://') &&
      !lower.startsWith('http://localhost/_capacitor_file_/') &&
      !lower.startsWith('http://127.0.0.1/_capacitor_file_/')
    ) {
      return true;
    }
    if (this.isImageUrlBlocked(trimmed)) return true;
    if (speciesId && speciesId !== 'chrysopogon_fulvus' && lower.includes('crysopogan_fulvus')) {
      return true;
    }
    const badTokens = [
      'data:image/svg+xml',
      '.svg',
      '.pdf',
      '.djvu',
      '.tif',
      'baltimore',
      'nactu',
      '33511866770',
      'dist-map',
      'distribution',
      'carte',
      'diagram',
      'florula_mortolensis',
      'catalogue_of_queensland',
      'fungicoll',
      'bsmfungicoll',
      'special:filepath',
      'iseilema_vaginiflorum_habit',
      'iseilema_membranaceum',
      'iseilema_macratherum',
      'popr7_001_php',
      'dichanthium_annulatum_%28marvel_grass%29',
      'collections.nmnh.si.edu',
      'object.jacq.org',
      'huhspecimenimages',
      'openherbarium.org',
      'iiif.rbge.org.uk',
      'data.nhm.ac.uk',
      'd2jcv3kl45hlgi.cloudfront.net',
      'nmnhbotany',
      'wellcome_v00',
      'indian_golden_oriole'
    ];
    if (isHerbariumOrDiagramAsset(trimmed)) return true;
    if (badTokens.some((tok) => lower.includes(tok))) return true;
    // Also disallow Dichanthium annulatum photo when copied onto unrelated non-Dichanthium extended grasses
    if (
      speciesId &&
      !speciesId.startsWith('dichanthium_') &&
      lower.includes('dichanthium_annulatum')
    ) {
      return true;
    }
    return false;
  }

  blockImageUrl(url: string): void {
    if (!url || url.startsWith('data:image/svg+xml')) return;
    try {
      const existing = this.getBlockedImageUrls();
      if (!existing.includes(url)) {
        const updated = [url, ...existing].slice(0, 500);
        localStorage.setItem(BLOCKED_IMAGES_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch {}
  }

  private getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = request.result;

        // Observations store
        if (!db.objectStoreNames.contains('observations')) {
          const obsStore = db.createObjectStore('observations', { keyPath: 'id' });
          obsStore.createIndex('timestamp', 'timestamp', { unique: false });
          obsStore.createIndex('speciesId', 'speciesId', { unique: false });
          obsStore.createIndex('synced', 'synced', { unique: false });
        }

        // Species Photos store (Wikimedia blobs + manual IBP uploads)
        if (!db.objectStoreNames.contains('species_photos')) {
          const photoStore = db.createObjectStore('species_photos', { keyPath: 'id' });
          photoStore.createIndex('speciesId', 'speciesId', { unique: false });
          photoStore.createIndex('addedAt', 'addedAt', { unique: false });
        }

        // Dynamically loaded species (for scaling beyond 72)
        if (!db.objectStoreNames.contains('dynamic_species')) {
          const speciesStore = db.createObjectStore('dynamic_species', { keyPath: 'id' });
          speciesStore.createIndex('scientificName', 'scientificName', { unique: false });
        }

        // Draft observation
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts', { keyPath: 'id' });
        }

        // Monitor self-healing logs
        if (!db.objectStoreNames.contains('monitor_logs')) {
          const logStore = db.createObjectStore('monitor_logs', { keyPath: 'id' });
          logStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }

        // Offline Binary Image Blobs store (Real image bytes for offline APK / field beats)
        if (!db.objectStoreNames.contains('offline_image_blobs')) {
          const blobStore = db.createObjectStore('offline_image_blobs', { keyPath: 'url' });
          blobStore.createIndex('savedAt', 'savedAt', { unique: false });
        }

        // v5 migration: purge stale cached snapshots of bundled core species so rectified taxonomy/phenology always wins
        if (event.oldVersion > 0 && event.oldVersion < 5 && db.objectStoreNames.contains('dynamic_species')) {
          try {
            const tx = request.transaction;
            if (tx) {
              const store = tx.objectStore('dynamic_species');
              const cursorReq = store.openCursor();
              cursorReq.onsuccess = () => {
                const cursor = cursorReq.result;
                if (!cursor) return;
                const val = cursor.value as GrassSpecies | undefined;
                if (val && !val.isDynamicallyLoaded) {
                  cursor.delete();
                }
                cursor.continue();
              };
            }
          } catch {}
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  // --- Observations ---
  async saveObservation(record: ObservationRecord): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('observations', 'readwrite');
      tx.objectStore('observations').put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getAllObservations(): Promise<ObservationRecord[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('observations', 'readonly');
      const req = tx.objectStore('observations').getAll();
      req.onsuccess = () => {
        const sorted = (req.result as ObservationRecord[]).sort((a, b) => b.timestamp - a.timestamp);
        resolve(sorted);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async deleteObservation(id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('observations', 'readwrite');
      tx.objectStore('observations').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Species Photos (Wikimedia + IBP Manual Uploads) ---
  async savePhoto(photo: GrassPhoto): Promise<void> {
    // Strictly prevent saving SVG drawings, broken URLs, insecure http://, or AI-blocked wrong URLs into photo repository
    if (!photo.url || this.isBadOrBrokenImageUrl(photo.url, photo.speciesId)) {
      return;
    }
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('species_photos', 'readwrite');
      tx.objectStore('species_photos').put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getPhotosBySpecies(speciesId: string): Promise<GrassPhoto[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('species_photos', 'readonly');
      const index = tx.objectStore('species_photos').index('speciesId');
      const req = index.getAll(speciesId);
      req.onsuccess = () => {
        // Return only authentic real botanical field photographs (strictly no SVG drawings, PDFs, http://, maps, or broken images)
        const filtered = (req.result as GrassPhoto[]).filter(
          p =>
            p.url &&
            !this.isBadOrBrokenImageUrl(p.url, speciesId) &&
            !(p.thumbnailUrl && this.isBadOrBrokenImageUrl(p.thumbnailUrl, speciesId)) &&
            !(p.attribution?.caption || '').toLowerCase().includes('map')
        );
        resolve(sortPhotosByPriority(filtered));
      };
      req.onerror = () => reject(req.error);
    });
  }

  async getAllPhotos(): Promise<GrassPhoto[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('species_photos', 'readonly');
      const req = tx.objectStore('species_photos').getAll();
      req.onsuccess = () => {
        // Return only authentic real botanical field photographs
        const filtered = (req.result as GrassPhoto[]).filter(
          p =>
            p.url &&
            !this.isBadOrBrokenImageUrl(p.url, p.speciesId) &&
            !(p.thumbnailUrl && this.isBadOrBrokenImageUrl(p.thumbnailUrl, p.speciesId)) &&
            !(p.attribution?.caption || '').toLowerCase().includes('map')
        );
        resolve(sortPhotosByPriority(filtered));
      };
      req.onerror = () => reject(req.error);
    });
  }

  async deletePhoto(photoId: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('species_photos', 'readwrite');
      tx.objectStore('species_photos').delete(photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async removeSpeciesImageByUrl(speciesId: string, badUrl: string): Promise<number> {
    if (!badUrl) return 0;
    this.blockImageUrl(badUrl);
    const db = await this.getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('species_photos', 'readwrite');
      const store = tx.objectStore('species_photos');
      const index = store.index('speciesId');
      const req = index.getAll(speciesId);
      let removedCount = 0;
      req.onsuccess = () => {
        const items = (req.result as GrassPhoto[]) || [];
        for (const item of items) {
          if (item.url === badUrl || item.thumbnailUrl === badUrl) {
            store.delete(item.id);
            removedCount++;
          }
        }
      };
      tx.oncomplete = () => resolve(removedCount);
      tx.onerror = () => resolve(removedCount);
    });
  }

  // --- Dynamic Species ---
  async saveDynamicSpecies(species: GrassSpecies): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('dynamic_species', 'readwrite');
      tx.objectStore('dynamic_species').put(species);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getAllDynamicSpecies(): Promise<GrassSpecies[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('dynamic_species', 'readonly');
      const req = tx.objectStore('dynamic_species').getAll();
      req.onsuccess = () => resolve(req.result as GrassSpecies[]);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteDynamicSpecies(speciesId: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('dynamic_species', 'readwrite');
      tx.objectStore('dynamic_species').delete(speciesId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Draft Observation ---
  async saveDraft(draft: ObservationDraft): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drafts', 'readwrite');
      tx.objectStore('drafts').put({ id: 'current_draft', ...draft });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getDraft(): Promise<ObservationDraft | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drafts', 'readonly');
      const req = tx.objectStore('drafts').get('current_draft');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async clearDraft(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drafts', 'readwrite');
      tx.objectStore('drafts').delete('current_draft');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Autonomous Monitor Logs ---
  async saveMonitorLog(log: MonitorLog): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('monitor_logs', 'readwrite');
      tx.objectStore('monitor_logs').put(log);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getRecentMonitorLogs(limit = 50): Promise<MonitorLog[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('monitor_logs', 'readonly');
      const req = tx.objectStore('monitor_logs').getAll();
      req.onsuccess = () => {
        const logs = (req.result as MonitorLog[]).sort((a, b) => b.timestamp - a.timestamp);
        resolve(logs.slice(0, limit));
      };
      req.onerror = () => reject(req.error);
    });
  }

  async clearMonitorLogs(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('monitor_logs', 'readwrite');
      tx.objectStore('monitor_logs').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Settings ---
  async getSettings(): Promise<AppSettings> {
    const defaultSettings: AppSettings = {
      language: 'mr',
      geminiApiKey: '',
      sttApiKey: '',
      enableAutonomousMonitor: true,
      autoSyncOnline: true,
      defaultObserverName: 'Field Botany Learner (Pench Flora Atlas)',
      rangePresets: [],
      roundPresets: [],
      beatPresets: []
    };

    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('settings', 'readonly');
        const req = tx.objectStore('settings').get('app_settings');
        req.onsuccess = () => {
          if (req.result && req.result.value) {
            resolve({ ...defaultSettings, ...req.result.value });
          } else {
            resolve(defaultSettings);
          }
        };
        req.onerror = () => resolve(defaultSettings);
      });
    } catch {
      return defaultSettings;
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'app_settings', value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Offline Binary Image Blobs (Real Bytes for APK & Offline Mode) ---
  getCachedObjectUrlSync(url?: string): string | null {
    if (!url) return null;
    return this.blobUrlMemoryCache.get(url) || null;
  }

  async saveOfflineImageBlob(url: string, blob: Blob): Promise<number> {
    if (!url || !blob || blob.size < 100) return 0;
    const db = await this.getDB();
    const record: OfflineImageBlobRecord = {
      url,
      blob,
      sizeBytes: blob.size,
      contentType: blob.type || 'image/jpeg',
      savedAt: Date.now()
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction('offline_image_blobs', 'readwrite');
      tx.objectStore('offline_image_blobs').put(record);
      tx.oncomplete = () => {
        try {
          if (!this.blobUrlMemoryCache.has(url)) {
            this.blobUrlMemoryCache.set(url, URL.createObjectURL(blob));
          }
        } catch {}
        resolve(blob.size);
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async getOfflineImageBlob(url: string): Promise<Blob | null> {
    if (!url) return null;
    try {
      const db = await this.getDB();
      return await new Promise((resolve) => {
        const tx = db.transaction('offline_image_blobs', 'readonly');
        const req = tx.objectStore('offline_image_blobs').get(url);
        req.onsuccess = () => {
          const rec = req.result as OfflineImageBlobRecord | undefined;
          resolve(rec?.blob || null);
        };
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  async hasOfflineImageBlob(url: string): Promise<boolean> {
    if (!url) return false;
    if (this.blobUrlMemoryCache.has(url)) return true;
    const blob = await this.getOfflineImageBlob(url);
    return !!blob && blob.size > 0;
  }

  async getOfflineImageObjectUrl(url: string): Promise<string | null> {
    if (!url) return null;
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    const mem = this.blobUrlMemoryCache.get(url);
    if (mem) return mem;

    const blob = await this.getOfflineImageBlob(url);
    if (!blob || blob.size === 0) return null;
    try {
      const objUrl = URL.createObjectURL(blob);
      this.blobUrlMemoryCache.set(url, objUrl);
      return objUrl;
    } catch {
      return null;
    }
  }

  async getOfflineBlobStats(): Promise<{ count: number; totalBytes: number }> {
    try {
      const db = await this.getDB();
      return await new Promise((resolve) => {
        const tx = db.transaction('offline_image_blobs', 'readonly');
        const store = tx.objectStore('offline_image_blobs');
        let count = 0;
        let totalBytes = 0;
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = (ev) => {
          const cursor = (ev.target as IDBRequest<IDBCursorWithValue | null>).result;
          if (cursor) {
            const val = cursor.value as OfflineImageBlobRecord;
            count++;
            totalBytes += Number(val?.sizeBytes || val?.blob?.size || 0);
            cursor.continue();
          } else {
            resolve({ count, totalBytes });
          }
        };
        cursorReq.onerror = () => resolve({ count: 0, totalBytes: 0 });
      });
    } catch {
      return { count: 0, totalBytes: 0 };
    }
  }

  async clearOfflineImageBlobs(): Promise<void> {
    try {
      this.blobUrlMemoryCache.forEach((objUrl) => {
        try {
          URL.revokeObjectURL(objUrl);
        } catch {}
      });
      this.blobUrlMemoryCache.clear();
      const db = await this.getDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('offline_image_blobs', 'readwrite');
        tx.objectStore('offline_image_blobs').clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  }
}

export const dbService = new GrassDB();
