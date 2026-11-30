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
const MAX_STORED_CLIPS = 120;

interface StoredVoiceClip {
  key: string;
  speciesId: string;
  lang: string;
  voicePersona: string;
  pcmBuffer: ArrayBuffer;
  savedAt: number;
}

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

  // Strict persona match so user's favourite voice (e.g., Kore) never switches to another persona
  for (const key of [
    makeVoiceClipKey(speciesId, lang, voicePersona),
    `${speciesId}::${lang}::${voicePersona}::sci2`
  ]) {
    const exact = await tryRead(key);
    if (exact?.pcmBuffer && exact.pcmBuffer.byteLength > 200) {
      return new Uint8Array(exact.pcmBuffer);
    }
  }

  return null;
}

export async function hasOfflineVoiceClip(speciesId: string, lang: string): Promise<boolean> {
  const clip = await getOfflineVoiceClip(speciesId, lang, 'Kore');
  return Boolean(clip && clip.byteLength > 200);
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
    void pruneOldClipsIfNeeded(db);
  }
  return saved;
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
