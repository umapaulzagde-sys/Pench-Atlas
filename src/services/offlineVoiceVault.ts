/**
 * Persistent Offline AI Voice Vault (IndexedDB)
 *
 * Stores generated 24kHz 16-bit PCM AI voice clips per species + language + persona
 * directly on the device so species opened in Airplane Mode / deep forest play the
 * exact HD AI-generated voice instantaneously at 0ms with zero internet.
 */

const DB_NAME = 'pench_ai_voice_vault_v1';
const STORE_NAME = 'voice_clips';
const DB_VERSION = 1;
const MAX_STORED_CLIPS = 4000;

export interface StoredVoiceClipRecord {
  key: string;
  speciesId: string;
  lang: string;
  voicePersona: string;
  pcmBuffer: ArrayBuffer;
  savedAt: number;
}

type StoredVoiceClip = StoredVoiceClipRecord;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('speciesId', 'speciesId', { unique: false });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export function makeVoiceClipKey(speciesId: string, lang: string, voicePersona: string): string {
  return `${speciesId}::${lang}::${voicePersona}`;
}

function buildVaultIdVariants(rawId: string): string[] {
  const trimmed = String(rawId || '').trim();
  if (!trimmed) return [];
  const lower = trimmed.toLowerCase();
  const safe = lower.replace(/[^a-z0-9_-]/g, '_');
  const allUnderscore = safe.replace(/-/g, '_');
  const allHyphen = safe.replace(/_/g, '-');
  return Array.from(new Set([trimmed, lower, safe, allUnderscore, allHyphen].filter(Boolean)));
}

export async function getOfflineVoiceClip(
  speciesId: string,
  lang: string,
  voicePersona: string
): Promise<Uint8Array | null> {
  const db = await openVaultDb();
  if (!db) return null;

  const tryRead = (key: string): Promise<StoredVoiceClip | null> =>
    new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve((req.result as StoredVoiceClip) || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

  // Strict language + persona match so user's favourite Kore voice never switches persona or language
  const idVariants = buildVaultIdVariants(speciesId);
  for (const idVar of idVariants) {
    for (const key of [
      makeVoiceClipKey(idVar, lang, voicePersona),
      `${idVar}::${lang}::${voicePersona}::sci2`
    ]) {
      const exact = await tryRead(key);
      if (exact?.pcmBuffer && exact.pcmBuffer.byteLength > 200) {
        return new Uint8Array(exact.pcmBuffer);
      }
    }
  }

  return null;
}

export async function hasOfflineVoiceClip(speciesId: string, lang: string): Promise<boolean> {
  const clip = await getOfflineVoiceClip(speciesId, lang, 'Kore');
  return Boolean(clip && clip.byteLength > 200);
}

let vaultKeyIndexHydrated = false;
const vaultKeyIndex = new Set<string>();

function addSpeciesToVaultKeyIndex(speciesId: string, lang: string, voicePersona: string) {
  for (const idVar of buildVaultIdVariants(speciesId)) {
    vaultKeyIndex.add(`${idVar}::${lang}::${voicePersona}`);
  }
}

export async function hydrateOfflineVoiceKeyIndex(): Promise<void> {
  if (vaultKeyIndexHydrated) return;
  const db = await openVaultDb();
  if (!db) {
    vaultKeyIndexHydrated = true;
    return;
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          const key = String(cursor.key || '');
          const parts = key.split('::');
          if (parts.length >= 3) {
            addSpeciesToVaultKeyIndex(parts[0], parts[1], parts[2]);
          }
          cursor.continue();
        } else {
          vaultKeyIndexHydrated = true;
          resolve();
        }
      };
      req.onerror = () => {
        vaultKeyIndexHydrated = true;
        resolve();
      };
    } catch {
      vaultKeyIndexHydrated = true;
      resolve();
    }
  });
}

export function isOfflineVoiceKeyIndexHydrated(): boolean {
  return vaultKeyIndexHydrated;
}

export function hasOfflineVoiceClipSync(
  speciesId: string,
  lang: string,
  voicePersona: string = 'Kore'
): boolean {
  if (!vaultKeyIndexHydrated) return false;
  for (const idVar of buildVaultIdVariants(speciesId)) {
    if (vaultKeyIndex.has(`${idVar}::${lang}::${voicePersona}`)) return true;
  }
  return false;
}

export function clearOfflineVoiceKeyIndex(): void {
  vaultKeyIndex.clear();
  vaultKeyIndexHydrated = false;
}

export async function saveOfflineVoiceClip(
  speciesId: string,
  lang: string,
  voicePersona: string,
  pcmBytes: Uint8Array
): Promise<boolean> {
  if (!pcmBytes || pcmBytes.byteLength < 200) return false;
  const db = await openVaultDb();
  if (!db) return false;

  // Ensure a clean standalone ArrayBuffer slice (not an oversized shared buffer)
  const copy = new Uint8Array(pcmBytes.byteLength);
  copy.set(pcmBytes);

  const record: StoredVoiceClip = {
    key: makeVoiceClipKey(speciesId, lang, voicePersona),
    speciesId,
    lang,
    voicePersona,
    pcmBuffer: copy.buffer,
    savedAt: Date.now()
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

  if (saved) {
    addSpeciesToVaultKeyIndex(speciesId, lang, voicePersona);
    void pruneOldClipsIfNeeded(db);
  }
  return saved;
}

export interface OfflineVoiceVaultStats {
  total: number;
  byLang: { mr: number; hi: number; en: number };
}

/**
 * Counts unique species clips currently accumulated inside the IndexedDB Kore Voice Vault
 * without loading audio buffers into memory.
 */
export async function getOfflineVoiceVaultStats(
  voicePersona: string = 'Kore'
): Promise<OfflineVoiceVaultStats> {
  const db = await openVaultDb();
  if (!db) return { total: 0, byLang: { mr: 0, hi: 0, en: 0 } };

  return new Promise((resolve) => {
    const sets = {
      mr: new Set<string>(),
      hi: new Set<string>(),
      en: new Set<string>()
    };
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          const key = String(cursor.key || '');
          const parts = key.split('::');
          if (parts.length >= 3 && parts[2] === voicePersona) {
            const normId = parts[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
            const lang = parts[1] as 'mr' | 'hi' | 'en';
            if (normId && (lang === 'mr' || lang === 'hi' || lang === 'en')) {
              sets[lang].add(normId);
            }
          }
          cursor.continue();
        } else {
          resolve({
            total: sets.mr.size + sets.hi.size + sets.en.size,
            byLang: {
              mr: sets.mr.size,
              hi: sets.hi.size,
              en: sets.en.size
            }
          });
        }
      };
      req.onerror = () => resolve({ total: 0, byLang: { mr: 0, hi: 0, en: 0 } });
    } catch {
      resolve({ total: 0, byLang: { mr: 0, hi: 0, en: 0 } });
    }
  });
}

/**
 * Iterates all stored clips for a given voice persona & language filter sequentially
 * using a cursor (memory-safe even for hundreds of clips).
 */
export async function forEachOfflineVoiceClip(
  voicePersona: string,
  languages: string[],
  visitor: (record: StoredVoiceClipRecord) => void | Promise<void>
): Promise<number> {
  const db = await openVaultDb();
  if (!db) return 0;

  const langSet = new Set(languages);
  const matchingKeys: string[] = await new Promise((resolve) => {
    const keys: string[] = [];
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          const key = String(cursor.key || '');
          const parts = key.split('::');
          if (parts.length >= 3 && parts[2] === voicePersona && langSet.has(parts[1])) {
            keys.push(key);
          }
          cursor.continue();
        } else {
          resolve(keys);
        }
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  let visited = 0;
  for (const key of matchingKeys) {
    const rec = await new Promise<StoredVoiceClipRecord | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve((req.result as StoredVoiceClipRecord) || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (rec?.pcmBuffer && rec.pcmBuffer.byteLength > 200) {
      await visitor(rec);
      visited += 1;
    }
  }
  return visited;
}

async function pruneOldClipsIfNeeded(db: IDBDatabase): Promise<void> {
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const countReq = store.count();
    countReq.onsuccess = () => {
      const total = countReq.result || 0;
      if (total <= MAX_STORED_CLIPS) return;
      const toRemove = total - MAX_STORED_CLIPS;
      const index = store.index('savedAt');
      let removed = 0;
      const cursorReq = index.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor && removed < toRemove) {
          cursor.delete();
          removed += 1;
          cursor.continue();
        }
      };
    };
  } catch {}
}

/**
 * Deletes offline Kore voice clips from IndexedDB for either a specific language ('mr' | 'hi' | 'en')
 * or all languages when `lang` is omitted. Returns the number of deleted records.
 */
export async function deleteOfflineVoiceClips(lang?: string): Promise<number> {
  const db = await openVaultDb();
  if (!db) return 0;

  return new Promise((resolve) => {
    let deleted = 0;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (!lang) {
        const countReq = store.count();
        countReq.onsuccess = () => {
          deleted = countReq.result || 0;
          store.clear();
        };
      } else {
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor) {
            const key = String(cursor.key || '');
            const parts = key.split('::');
            if (parts[1] === lang) {
              cursor.delete();
              deleted += 1;
            }
            cursor.continue();
          }
        };
      }
      tx.oncomplete = () => {
        clearOfflineVoiceKeyIndex();
        void hydrateOfflineVoiceKeyIndex();
        resolve(deleted);
      };
      tx.onerror = () => resolve(deleted);
    } catch {
      resolve(deleted);
    }
  });
}
