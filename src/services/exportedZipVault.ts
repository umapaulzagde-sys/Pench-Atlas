/**
 * Persistent In-App Exported ZIP Vault (IndexedDB)
 *
 * Permanently stores finished Photo & Audio Pack ZIP blobs inside the browser's IndexedDB
 * immediately upon export so the admin NEVER has to re-export hundreds of files just to
 * re-download, re-install into the app, or publish to GitHub Releases.
 */

export type ExportedZipSlot =
  | 'photos_full'
  | 'photos_update'
  | 'audio_mr'
  | 'audio_hi'
  | 'audio_en'
  | 'audio_full'
  | 'audio_update';

export interface SavedExportedZipMeta {
  slot: ExportedZipSlot;
  kind: 'photos' | 'audio';
  isPartial: boolean;
  filename: string;
  releaseTag: string;
  fileCount: number;
  sizeBytes: number;
  savedAt: number;
}

export interface SavedExportedZipRecord extends SavedExportedZipMeta {
  blob: Blob;
}

export const ZIP_SLOT_CONFIG: Record<
  ExportedZipSlot,
  { kind: 'photos' | 'audio'; isPartial: boolean; filename: string; releaseTag: string; label: string }
> = {
  photos_full: {
    kind: 'photos',
    isPartial: false,
    filename: 'grass-hd-photos-pack.zip',
    releaseTag: 'photos-v1',
    label: 'Full HD Photos Pack'
  },
  photos_update: {
    kind: 'photos',
    isPartial: true,
    filename: 'grass-hd-photos-update.zip',
    releaseTag: 'photos-update-v1',
    label: 'Partial Photos Update'
  },
  audio_mr: {
    kind: 'audio',
    isPartial: false,
    filename: 'grass-ai-audio-mr-pack.zip',
    releaseTag: 'audio-mr-v1',
    label: 'Marathi Kore Pack (MR)'
  },
  audio_hi: {
    kind: 'audio',
    isPartial: false,
    filename: 'grass-ai-audio-hi-pack.zip',
    releaseTag: 'audio-hi-v1',
    label: 'Hindi Kore Pack (HI)'
  },
  audio_en: {
    kind: 'audio',
    isPartial: false,
    filename: 'grass-ai-audio-en-pack.zip',
    releaseTag: 'audio-en-v1',
    label: 'English Kore Pack (EN)'
  },
  audio_full: {
    kind: 'audio',
    isPartial: false,
    filename: 'grass-ai-audio-pack.zip',
    releaseTag: 'audio-v1',
    label: 'All-in-One Voice Pack'
  },
  audio_update: {
    kind: 'audio',
    isPartial: true,
    filename: 'grass-ai-audio-update.zip',
    releaseTag: 'audio-update-v1',
    label: 'Partial Voice Update'
  }
};

export const EXPORTED_ZIP_VAULT_UPDATED_EVENT = 'pench-exported-zip-vault-updated';

const DB_NAME = 'pench_exported_zip_vault_v1';
const STORE_NAME = 'exported_zips';
const DB_VERSION = 1;

let vaultDbPromise: Promise<IDBDatabase | null> | null = null;

function openZipVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (vaultDbPromise) return vaultDbPromise;

  vaultDbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'slot' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return vaultDbPromise;
}

function notifyVaultUpdated(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(EXPORTED_ZIP_VAULT_UPDATED_EVENT));
  } catch {}
}

export async function saveExportedZipToVault(
  slot: ExportedZipSlot,
  blob: Blob,
  fileCount: number
): Promise<SavedExportedZipMeta | null> {
  if (!blob || blob.size < 100) return null;
  const db = await openZipVaultDb();
  if (!db) return null;

  const cfg = ZIP_SLOT_CONFIG[slot];
  const record: SavedExportedZipRecord = {
    slot,
    kind: cfg.kind,
    isPartial: cfg.isPartial,
    filename: cfg.filename,
    releaseTag: cfg.releaseTag,
    fileCount,
    sizeBytes: blob.size,
    savedAt: Date.now(),
    blob
  };

  const saved = await new Promise<boolean>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });

  if (!saved) return null;
  notifyVaultUpdated();
  const { blob: _ignored, ...meta } = record;
  return meta;
}

export async function listSavedExportedZips(): Promise<SavedExportedZipMeta[]> {
  const db = await openZipVaultDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as SavedExportedZipRecord[];
        const metas: SavedExportedZipMeta[] = rows
          .filter((r) => r && r.slot && r.blob && r.blob.size > 100)
          .map(({ blob: _b, ...meta }) => meta)
          .sort((a, b) => b.savedAt - a.savedAt);
        resolve(metas);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getSavedExportedZip(
  slot: ExportedZipSlot
): Promise<SavedExportedZipRecord | null> {
  const db = await openZipVaultDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(slot);
      req.onsuccess = () => {
        const rec = req.result as SavedExportedZipRecord | undefined;
        resolve(rec && rec.blob && rec.blob.size > 100 ? rec : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteSavedExportedZip(slot: ExportedZipSlot): Promise<boolean> {
  const db = await openZipVaultDb();
  if (!db) return false;

  const ok = await new Promise<boolean>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slot);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
  if (ok) notifyVaultUpdated();
  return ok;
}

export function downloadZipBlobNow(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
