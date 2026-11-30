/**
 * Native Android & Cross-Platform Offline Pack Storage Service
 *
 * Uses @capacitor/filesystem with Directory.Data (app-owned persistent storage that works
 * reliably across Android 13, 14, and 15 without scoped-storage permission failures) to store:
 *  - GrassFieldNotebook/ai_audio/        (extracted .wav/.pcm AI voice clips)
 *  - GrassFieldNotebook/species_images/  (extracted HD species photographs)
 *  - GrassFieldNotebook/field_notes/     (field study notes & backups)
 *
 * Automatic Targeted Species Mapping:
 *  - Reads `photo-manifest.json` / `voice-manifest.json` inside downloaded ZIPs (when present)
 *    plus normalizes filename stems (exact, underscore, hyphen) so every extracted photo and
 *    audio clip automatically routes straight to its exact target species with zero restart.
 *
 * CRITICAL MEMORY SAFETY:
 *  Both downloadAndExtractAudioZip and downloadAndExtractPhotoZip unpack and write files
 *  SEQUENTIALLY one-by-one (never Promise.all) so mid-range Android devices never crash
 *  from out-of-memory spikes while extracting hundreds of media files.
 */

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import JSZip from 'jszip';
import { Language } from '../types';
import { saveOfflineVoiceClip } from './offlineVoiceVault';
import { dbService } from './db';
import {
  base64ToUint8Array,
  pcm16ToWavBytes,
  uint8ArrayToBase64,
  wavOrPcmToRawPcm
} from '../utils/wavAudioHelper';

export const NATIVE_ROOT_DIR = 'GrassFieldNotebook';
export const NATIVE_AUDIO_DIR = `${NATIVE_ROOT_DIR}/ai_audio`;
export const NATIVE_IMAGES_DIR = `${NATIVE_ROOT_DIR}/species_images`;
export const NATIVE_NOTES_DIR = `${NATIVE_ROOT_DIR}/field_notes`;
export const NATIVE_MEDIA_UPDATED_EVENT = 'native-media-pack-updated';

const AUDIO_PACK_META_KEY = 'pench_native_audio_pack_meta_v1';
const PHOTO_PACK_META_KEY = 'pench_native_photo_pack_meta_v1';
const PHOTO_INDEX_MAP_KEY = 'pench_native_photo_index_map_v1';
const AUDIO_INDEX_MAP_KEY = 'pench_native_audio_index_map_v1';

export interface InstalledPackMeta {
  installedCount: number;
  totalBytes: number;
  updatedAt: number;
  sourceUrl: string;
}

export interface PackDownloadProgress {
  phase: 'downloading' | 'extracting' | 'complete' | 'error';
  percent: number;
  processedFiles: number;
  totalFiles: number;
  currentFile?: string;
  messageMr: string;
  messageEn: string;
}

export interface InstalledMediaStatus {
  audioPack: InstalledPackMeta;
  photoPack: InstalledPackMeta;
  isNativeFilesystem: boolean;
}

const DEFAULT_META: InstalledPackMeta = {
  installedCount: 0,
  totalBytes: 0,
  updatedAt: 0,
  sourceUrl: ''
};

// Fast synchronous in-memory lookup maps hydrated on startup
const photoSrcBySpeciesId = new Map<string, string>();
const audioPathByKey = new Map<string, string>();
let foldersInitialized = false;

function isNativeFs(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function dispatchMediaUpdated(kind: 'photos' | 'audio'): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(NATIVE_MEDIA_UPDATED_EVENT, { detail: { kind } }));
  } catch {}
}

/**
 * Generates normalized lookup key variants for any speciesId so
 * hyphenated, underscored, and mixed-case IDs always hit the exact target species.
 */
function buildSpeciesKeyVariants(rawId: string): string[] {
  const trimmed = rawId.trim().toLowerCase();
  if (!trimmed) return [];
  const safeUnderscore = trimmed.replace(/[^a-z0-9_-]/g, '_');
  const allUnderscore = safeUnderscore.replace(/-/g, '_');
  const allHyphen = safeUnderscore.replace(/_/g, '-');
  return Array.from(new Set([trimmed, safeUnderscore, allUnderscore, allHyphen].filter(Boolean)));
}

export function getInstalledPackStatus(): InstalledMediaStatus {
  return {
    audioPack: readJsonStorage<InstalledPackMeta>(AUDIO_PACK_META_KEY, DEFAULT_META),
    photoPack: readJsonStorage<InstalledPackMeta>(PHOTO_PACK_META_KEY, DEFAULT_META),
    isNativeFilesystem: isNativeFs()
  };
}

/**
 * Silently ensures GrassFieldNotebook/{ai_audio,species_images,field_notes} exist
 * inside app-owned Directory.Data and hydrates the synchronous photo/audio lookup maps.
 */
export async function initializeNativeFolders(): Promise<void> {
  // Always hydrate cached index maps first (0ms sync hits for CachedImg & AiVoicePlayer)
  hydrateIndexesFromStorage();

  if (foldersInitialized) return;
  foldersInitialized = true;

  if (!isNativeFs()) return;

  const dirs = [NATIVE_ROOT_DIR, NATIVE_AUDIO_DIR, NATIVE_IMAGES_DIR, NATIVE_NOTES_DIR];
  for (const dirPath of dirs) {
    try {
      await Filesystem.mkdir({
        path: dirPath,
        directory: Directory.Data,
        recursive: true
      });
    } catch {
      // Directory already exists — safe to ignore
    }
  }

  // Re-index existing native files in case storage persisted across an app update
  await rescanNativeIndexes().catch(() => {});
}

function hydrateIndexesFromStorage(): void {
  const savedPhotos = readJsonStorage<Record<string, string>>(PHOTO_INDEX_MAP_KEY, {});
  for (const [k, v] of Object.entries(savedPhotos)) {
    if (k && v) {
      for (const variant of buildSpeciesKeyVariants(k)) {
        photoSrcBySpeciesId.set(variant, v);
      }
    }
  }
  const savedAudio = readJsonStorage<Record<string, string>>(AUDIO_INDEX_MAP_KEY, {});
  for (const [k, v] of Object.entries(savedAudio)) {
    if (k && v) {
      audioPathByKey.set(k.toLowerCase(), v);
    }
  }
}

async function rescanNativeIndexes(): Promise<void> {
  if (!isNativeFs()) return;

  try {
    const imgDir = await Filesystem.readdir({
      path: NATIVE_IMAGES_DIR,
      directory: Directory.Data
    });
    const photoMap: Record<string, string> = {
      ...readJsonStorage<Record<string, string>>(PHOTO_INDEX_MAP_KEY, {})
    };
    for (const entry of imgDir.files) {
      const name = typeof entry === 'string' ? entry : entry.name;
      if (!/\.(jpg|jpeg|png|webp)$/i.test(name)) continue;
      const baseId = normalizeSpeciesFileStem(name);
      const uriRes = await Filesystem.getUri({
        path: `${NATIVE_IMAGES_DIR}/${name}`,
        directory: Directory.Data
      });
      const converted = Capacitor.convertFileSrc(uriRes.uri);
      if (baseId && converted) {
        for (const variant of buildSpeciesKeyVariants(baseId)) {
          photoMap[variant] = converted;
          photoSrcBySpeciesId.set(variant, converted);
        }
      }
    }
    if (Object.keys(photoMap).length > 0) {
      writeJsonStorage(PHOTO_INDEX_MAP_KEY, photoMap);
    }
  } catch {}

  try {
    const audioDir = await Filesystem.readdir({
      path: NATIVE_AUDIO_DIR,
      directory: Directory.Data
    });
    const audioMap: Record<string, string> = {
      ...readJsonStorage<Record<string, string>>(AUDIO_INDEX_MAP_KEY, {})
    };
    for (const entry of audioDir.files) {
      const name = typeof entry === 'string' ? entry : entry.name;
      if (!/\.(wav|pcm|mp3|ogg|m4a)$/i.test(name)) continue;
      const { speciesId, lang } = parseAudioZipEntryMeta(name);
      const fullPath = `${NATIVE_AUDIO_DIR}/${name}`;
      const stem = name.replace(/\.[^.]+$/, '').toLowerCase();
      audioMap[stem] = fullPath;
      audioPathByKey.set(stem, fullPath);
      for (const variant of buildSpeciesKeyVariants(speciesId)) {
        audioMap[`${variant}::${lang}`] = fullPath;
        audioPathByKey.set(`${variant}::${lang}`, fullPath);
        if (lang === 'mr') {
          audioMap[variant] = fullPath;
          audioPathByKey.set(variant, fullPath);
        }
      }
    }
    if (Object.keys(audioMap).length > 0) {
      writeJsonStorage(AUDIO_INDEX_MAP_KEY, audioMap);
    }
  } catch {}
}

function normalizeSpeciesFileStem(filename: string): string {
  const leaf = filename.split('/').pop() || filename;
  return leaf
    .replace(/\.[^.]+$/, '')
    .replace(/__(thumb|hd|primary|0)$/i, '')
    .trim()
    .toLowerCase();
}

/**
 * Parses an extracted audio filename like:
 *  - `madhuca_longifolia.wav` -> { speciesId: 'madhuca_longifolia', lang: 'mr' }
 *  - `madhuca_longifolia_mr.wav` -> { speciesId: 'madhuca_longifolia', lang: 'mr' }
 *  - `madhuca_longifolia_en.wav` -> { speciesId: 'madhuca_longifolia', lang: 'en' }
 *  - `mr/madhuca_longifolia.wav` -> { speciesId: 'madhuca_longifolia', lang: 'mr' }
 */
function parseAudioZipEntryMeta(entryPath: string): {
  speciesId: string;
  lang: Language;
  cleanFilename: string;
} {
  const normalized = entryPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = normalized.split('/');
  const leaf = parts[parts.length - 1] || normalized;
  const folderHint = parts.length > 1 ? parts[parts.length - 2].toLowerCase() : '';
  const extMatch = leaf.match(/\.([^.]+)$/);
  const ext = (extMatch ? extMatch[1] : 'wav').toLowerCase();
  let stem = leaf.replace(/\.[^.]+$/, '');

  let lang: Language = 'mr';
  if (/_en$/i.test(stem) || folderHint === 'en') {
    lang = 'en';
    stem = stem.replace(/_en$/i, '');
  } else if (/_hi$/i.test(stem) || folderHint === 'hi') {
    lang = 'hi';
    stem = stem.replace(/_hi$/i, '');
  } else if (/_mr$/i.test(stem) || folderHint === 'mr') {
    lang = 'mr';
    stem = stem.replace(/_mr$/i, '');
  }

  const safeSpeciesId = stem.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  const cleanFilename = lang === 'mr' ? `${safeSpeciesId}.${ext}` : `${safeSpeciesId}_${lang}.${ext}`;
  return { speciesId: safeSpeciesId, lang, cleanFilename };
}

async function fetchZipWithProgress(
  zipUrl: string,
  onDownloadPercent: (pct: number) => void
): Promise<ArrayBuffer> {
  // On Native Android/iOS APK: download natively via @capacitor/filesystem to bypass
  // Android WebView CORS restrictions on GitHub Releases 302 redirects (objects.githubusercontent.com).
  if (isNativeFs()) {
    const tempPath = `temp_pack_${Date.now()}.zip`;
    let progressHandle: { remove: () => Promise<void> } | null = null;

    try {
      try {
        progressHandle = await Filesystem.addListener('progress', (ev) => {
          if (ev.url && ev.url !== zipUrl) return;
          if (ev.contentLength && ev.contentLength > 0) {
            const pct = Math.min(48, Math.max(4, Math.round((ev.bytes / ev.contentLength) * 48)));
            onDownloadPercent(pct);
          } else {
            onDownloadPercent(24);
          }
        });
      } catch {
        // Progress listener optional
      }

      onDownloadPercent(6);
      const dlResult = await Filesystem.downloadFile({
        url: zipUrl,
        path: tempPath,
        directory: Directory.Cache,
        progress: true,
        recursive: true
      });

      onDownloadPercent(49);

      // Read downloaded ZIP directly as binary ArrayBuffer via Capacitor's same-origin local file server
      // (avoids large base64 JS string allocations on mid-range Android phones)
      let fileUri = dlResult.path || '';
      if (!fileUri) {
        const uriRes = await Filesystem.getUri({
          path: tempPath,
          directory: Directory.Cache
        });
        fileUri = uriRes.uri;
      }

      try {
        const localSrc = Capacitor.convertFileSrc(fileUri);
        const localRes = await fetch(localSrc);
        if (localRes.ok) {
          const buf = await localRes.arrayBuffer();
          if (buf.byteLength > 64) {
            onDownloadPercent(50);
            return buf;
          }
        }
      } catch {
        // Fallback to Filesystem.readFile below
      }

      const readRes = await Filesystem.readFile({
        path: tempPath,
        directory: Directory.Cache
      });
      if (typeof readRes.data === 'string' && readRes.data.length > 64) {
        onDownloadPercent(50);
        return base64ToUint8Array(readRes.data).slice().buffer;
      }

      throw new Error('Downloaded ZIP file was empty or unreadable.');
    } finally {
      if (progressHandle) {
        await progressHandle.remove().catch(() => {});
      }
      await Filesystem.deleteFile({
        path: tempPath,
        directory: Directory.Cache
      }).catch(() => {});
    }
  }

  // Web / Desktop browser streaming download
  const response = await fetch(zipUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Download failed (HTTP ${response.status})`);
  }

  const contentLength = Number(response.headers.get('content-length') || '0');
  if (!response.body || !contentLength) {
    onDownloadPercent(35);
    const buf = await response.arrayBuffer();
    onDownloadPercent(50);
    return buf;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      const pct = Math.min(48, Math.round((received / contentLength) * 48));
      onDownloadPercent(pct);
    }
  }

  const merged = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  onDownloadPercent(50);
  return merged.buffer;
}

/**
 * Core sequential Audio ZIP extractor shared by cloud download & local ZIP file import.
 * Reads optional `voice-manifest.json` so every clip automatically maps straight to its exact target species.
 */
export async function extractAudioZipBuffer(
  arrayBuffer: ArrayBuffer,
  sourceLabel: string,
  onProgress?: (progress: PackDownloadProgress) => void
): Promise<InstalledPackMeta> {
  await initializeNativeFolders();

  const zip = await JSZip.loadAsync(arrayBuffer);

  // Optional manifest lookup: fileName -> { speciesId, lang }
  const manifestByFile = new Map<string, { speciesId: string; lang?: Language }>();
  const manifestEntry = Object.values(zip.files).find(
    (entry) => !entry.dir && /(^|\/)voice-manifest\.json$/i.test(entry.name)
  );
  if (manifestEntry) {
    try {
      const jsonText = await manifestEntry.async('text');
      const parsed = JSON.parse(jsonText);
      const files = Array.isArray(parsed?.files) ? parsed.files : [];
      for (const item of files) {
        if (item?.fileName && item?.speciesId) {
          const leaf = String(item.fileName).split('/').pop()?.toLowerCase() || '';
          manifestByFile.set(leaf, {
            speciesId: String(item.speciesId),
            lang: item.lang === 'en' || item.lang === 'hi' || item.lang === 'mr' ? item.lang : undefined
          });
        }
      }
    } catch {}
  }

  const audioEntries = Object.values(zip.files).filter(
    (entry) =>
      !entry.dir &&
      !entry.name.startsWith('__MACOSX/') &&
      /\.(wav|pcm|mp3|ogg|m4a)$/i.test(entry.name)
  );

  const totalFiles = audioEntries.length;
  if (totalFiles === 0) {
    throw new Error('No playable audio files (.wav / .pcm) found inside the ZIP archive.');
  }

  let installedCount = 0;
  let totalBytes = 0;
  const audioMap: Record<string, string> = {
    ...readJsonStorage<Record<string, string>>(AUDIO_INDEX_MAP_KEY, {})
  };
  const native = isNativeFs();

  // CRITICAL: Strict sequential extraction loop (one-by-one) to avoid Android OOM spikes
  for (let i = 0; i < totalFiles; i++) {
    const entry = audioEntries[i];
    const leafLower = (entry.name.split('/').pop() || entry.name).toLowerCase();
    const parsedMeta = parseAudioZipEntryMeta(entry.name);
    const manifestHit = manifestByFile.get(leafLower);
    const canonicalSpeciesId = manifestHit?.speciesId || parsedMeta.speciesId;
    const lang: Language = manifestHit?.lang || parsedMeta.lang;
    const safeId = canonicalSpeciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const extMatch = leafLower.match(/\.([^.]+)$/);
    const ext = (extMatch ? extMatch[1] : 'wav').toLowerCase();
    const cleanFilename = lang === 'mr' ? `${safeId}.${ext}` : `${safeId}_${lang}.${ext}`;

    const rawBytes = await entry.async('uint8array');
    const isPcm = /\.pcm$/i.test(entry.name);
    const wavBytes = isPcm ? pcm16ToWavBytes(rawBytes) : rawBytes;
    const finalFileName = isPcm ? cleanFilename.replace(/\.pcm$/i, '.wav') : cleanFilename;
    totalBytes += wavBytes.byteLength;

    const keyVariants = Array.from(
      new Set([
        ...buildSpeciesKeyVariants(canonicalSpeciesId),
        ...buildSpeciesKeyVariants(parsedMeta.speciesId)
      ])
    );

    if (native) {
      const targetPath = `${NATIVE_AUDIO_DIR}/${finalFileName}`;
      await Filesystem.writeFile({
        path: targetPath,
        directory: Directory.Data,
        data: uint8ArrayToBase64(wavBytes),
        recursive: true
      });
      const stemKey = finalFileName.replace(/\.[^.]+$/, '').toLowerCase();
      audioMap[stemKey] = targetPath;
      audioPathByKey.set(stemKey, targetPath);
      for (const variant of keyVariants) {
        audioMap[`${variant}::${lang}`] = targetPath;
        audioPathByKey.set(`${variant}::${lang}`, targetPath);
        if (lang === 'mr') {
          audioMap[variant] = targetPath;
          audioPathByKey.set(variant, targetPath);
        }
      }
    } else {
      // Web / Desktop fallback: store PCM in IndexedDB Offline Voice Vault locked strictly to favourite Kore voice
      const { pcm } = wavOrPcmToRawPcm(wavBytes);
      await saveOfflineVoiceClip(canonicalSpeciesId, lang, 'Kore', pcm);
      if (parsedMeta.speciesId !== canonicalSpeciesId) {
        await saveOfflineVoiceClip(parsedMeta.speciesId, lang, 'Kore', pcm).catch(() => {});
      }
      for (const variant of keyVariants) {
        const key = `${variant}::${lang}`;
        audioMap[key] = `idb://${key}`;
        audioPathByKey.set(key, `idb://${key}`);
      }
    }

    installedCount += 1;
    const pct = 50 + Math.round(((i + 1) / totalFiles) * 50);
    onProgress?.({
      phase: 'extracting',
      percent: Math.min(99, pct),
      processedFiles: i + 1,
      totalFiles,
      currentFile: finalFileName,
      messageMr: `आवाज फाईल्स संग्रहित होत आहेत (${i + 1} / ${totalFiles})...`,
      messageEn: `Extracting voice files (${i + 1} / ${totalFiles})...`
    });
  }

  writeJsonStorage(AUDIO_INDEX_MAP_KEY, audioMap);

  const meta: InstalledPackMeta = {
    installedCount,
    totalBytes,
    updatedAt: Date.now(),
    sourceUrl: sourceLabel
  };
  writeJsonStorage(AUDIO_PACK_META_KEY, meta);
  dispatchMediaUpdated('audio');

  onProgress?.({
    phase: 'complete',
    percent: 100,
    processedFiles: installedCount,
    totalFiles,
    messageMr: `आवाज पॅक तयार! (${installedCount} फाईल्स)`,
    messageEn: `Voice Pack ready! (${installedCount} files)`
  });

  return meta;
}

/**
 * Downloads and SEQUENTIALLY extracts the AI Voice Audio Pack ZIP into:
 *  - Native Android: Directory.Data -> GrassFieldNotebook/ai_audio/<species_id>.wav
 *  - Web/PWA: IndexedDB Offline Voice Vault (Kore voice persona)
 */
export async function downloadAndExtractAudioZip(
  zipUrl: string,
  onProgress?: (progress: PackDownloadProgress) => void
): Promise<InstalledPackMeta> {
  await initializeNativeFolders();

  onProgress?.({
    phase: 'downloading',
    percent: 4,
    processedFiles: 0,
    totalFiles: 0,
    messageMr: 'आवाज पॅक डाउनलोड होत आहे...',
    messageEn: 'Downloading Voice Pack...'
  });

  const arrayBuffer = await fetchZipWithProgress(zipUrl, (dlPct) => {
    onProgress?.({
      phase: 'downloading',
      percent: dlPct,
      processedFiles: 0,
      totalFiles: 0,
      messageMr: `आवाज पॅक डाउनलोड होत आहे (${dlPct}%)...`,
      messageEn: `Downloading Voice Pack (${dlPct}%)...`
    });
  });

  return extractAudioZipBuffer(arrayBuffer, zipUrl, onProgress);
}

/**
 * Core sequential HD Photo ZIP extractor shared by cloud download & local ZIP file import.
 * Reads optional `photo-manifest.json` so every image automatically binds to its exact target species.
 */
export async function extractPhotoZipBuffer(
  arrayBuffer: ArrayBuffer,
  sourceLabel: string,
  onProgress?: (progress: PackDownloadProgress) => void
): Promise<InstalledPackMeta> {
  await initializeNativeFolders();

  const zip = await JSZip.loadAsync(arrayBuffer);

  // Optional manifest lookup: fileName -> canonical speciesId
  const manifestSpeciesByFile = new Map<string, string>();
  const manifestEntry = Object.values(zip.files).find(
    (entry) => !entry.dir && /(^|\/)photo-manifest\.json$/i.test(entry.name)
  );
  if (manifestEntry) {
    try {
      const jsonText = await manifestEntry.async('text');
      const parsed = JSON.parse(jsonText);
      const files = Array.isArray(parsed?.files) ? parsed.files : [];
      for (const item of files) {
        if (item?.fileName && item?.speciesId) {
          const leaf = String(item.fileName).split('/').pop()?.toLowerCase() || '';
          manifestSpeciesByFile.set(leaf, String(item.speciesId));
        }
      }
    } catch {}
  }

  const imageEntries = Object.values(zip.files).filter(
    (entry) =>
      !entry.dir &&
      !entry.name.startsWith('__MACOSX/') &&
      /\.(jpg|jpeg|png|webp)$/i.test(entry.name)
  );

  const totalFiles = imageEntries.length;
  if (totalFiles === 0) {
    throw new Error('No species images (.jpg / .png / .webp) found inside the ZIP archive.');
  }

  let installedCount = 0;
  let totalBytes = 0;
  const photoMap: Record<string, string> = {
    ...readJsonStorage<Record<string, string>>(PHOTO_INDEX_MAP_KEY, {})
  };
  const native = isNativeFs();

  // CRITICAL: Strict sequential extraction loop (one-by-one) to prevent OOM crashes on Android
  for (let i = 0; i < totalFiles; i++) {
    const entry = imageEntries[i];
    const origLeaf = entry.name.split('/').pop() || entry.name;
    const leafName = origLeaf.replace(/[^a-zA-Z0-9._-]/g, '_');
    const speciesStem = normalizeSpeciesFileStem(leafName);
    const manifestSpeciesId = manifestSpeciesByFile.get(origLeaf.toLowerCase()) || speciesStem;
    const bytes = await entry.async('uint8array');
    totalBytes += bytes.byteLength;

    const keyVariants = Array.from(
      new Set([
        ...buildSpeciesKeyVariants(manifestSpeciesId),
        ...buildSpeciesKeyVariants(speciesStem)
      ])
    );

    if (native) {
      const targetPath = `${NATIVE_IMAGES_DIR}/${leafName}`;
      await Filesystem.writeFile({
        path: targetPath,
        directory: Directory.Data,
        data: uint8ArrayToBase64(bytes),
        recursive: true
      });
      const uriRes = await Filesystem.getUri({
        path: targetPath,
        directory: Directory.Data
      });
      const webviewSrc = Capacitor.convertFileSrc(uriRes.uri);
      if (webviewSrc) {
        for (const variant of keyVariants) {
          photoMap[variant] = webviewSrc;
          photoSrcBySpeciesId.set(variant, webviewSrc);
        }
      }
    } else {
      // Web / Desktop fallback: persist blob into IndexedDB offline image store
      const ext = leafName.split('.').pop()?.toLowerCase() || 'jpg';
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      const blob = new Blob([bytes.slice().buffer], { type: mime });
      const primaryKey = `native-photo://${manifestSpeciesId.toLowerCase()}`;
      await dbService.saveOfflineImageBlob(primaryKey, blob);
      const objUrl = URL.createObjectURL(blob);
      for (const variant of keyVariants) {
        photoMap[variant] = primaryKey;
        photoSrcBySpeciesId.set(variant, objUrl);
      }
    }

    installedCount += 1;
    const pct = 50 + Math.round(((i + 1) / totalFiles) * 50);
    onProgress?.({
      phase: 'extracting',
      percent: Math.min(99, pct),
      processedFiles: i + 1,
      totalFiles,
      currentFile: leafName,
      messageMr: `फोटो संग्रहित होत आहेत (${i + 1} / ${totalFiles})...`,
      messageEn: `Extracting HD photos (${i + 1} / ${totalFiles})...`
    });
  }

  writeJsonStorage(PHOTO_INDEX_MAP_KEY, photoMap);

  const meta: InstalledPackMeta = {
    installedCount,
    totalBytes,
    updatedAt: Date.now(),
    sourceUrl: sourceLabel
  };
  writeJsonStorage(PHOTO_PACK_META_KEY, meta);
  dispatchMediaUpdated('photos');

  onProgress?.({
    phase: 'complete',
    percent: 100,
    processedFiles: installedCount,
    totalFiles,
    messageMr: `फोटो पॅक तयार! (${installedCount} फोटो)`,
    messageEn: `Photo Pack ready! (${installedCount} photos)`
  });

  return meta;
}

/**
 * Downloads and SEQUENTIALLY extracts the HD Species Photo Pack ZIP into:
 *  - Native Android: Directory.Data -> GrassFieldNotebook/species_images/<species_id>.jpg
 *  - Web/PWA: IndexedDB offline image blob store keyed by `native-photo://<species_id>`
 */
export async function downloadAndExtractPhotoZip(
  zipUrl: string,
  onProgress?: (progress: PackDownloadProgress) => void
): Promise<InstalledPackMeta> {
  await initializeNativeFolders();

  onProgress?.({
    phase: 'downloading',
    percent: 4,
    processedFiles: 0,
    totalFiles: 0,
    messageMr: 'फोटो पॅक डाउनलोड होत आहे...',
    messageEn: 'Downloading Photo Pack...'
  });

  const arrayBuffer = await fetchZipWithProgress(zipUrl, (dlPct) => {
    onProgress?.({
      phase: 'downloading',
      percent: dlPct,
      processedFiles: 0,
      totalFiles: 0,
      messageMr: `फोटो पॅक डाउनलोड होत आहे (${dlPct}%)...`,
      messageEn: `Downloading Photo Pack (${dlPct}%)...`
    });
  });

  return extractPhotoZipBuffer(arrayBuffer, zipUrl, onProgress);
}

/**
 * Imports and auto-extracts a local ZIP file (Audio or Photo pack) picked from device storage
 * straight into the APK folders and targeted species maps.
 */
export async function importLocalMediaZipFile(
  file: File,
  kind: 'audio' | 'photos',
  onProgress?: (progress: PackDownloadProgress) => void
): Promise<InstalledPackMeta> {
  onProgress?.({
    phase: 'downloading',
    percent: 25,
    processedFiles: 0,
    totalFiles: 0,
    messageMr: `${file.name} वाचत आहे...`,
    messageEn: `Reading ${file.name}...`
  });
  const buf = await file.arrayBuffer();
  if (kind === 'audio') {
    return extractAudioZipBuffer(buf, `local://${file.name}`, onProgress);
  }
  return extractPhotoZipBuffer(buf, `local://${file.name}`, onProgress);
}

/**
 * Reads an extracted native audio file from `GrassFieldNotebook/ai_audio/<species_id>.wav`
 * (or language-suffixed `<species_id>_en.wav`) and returns its raw Uint8Array bytes.
 */
export async function readNativeAudioFileBytes(
  speciesId: string,
  lang: Language
): Promise<Uint8Array | null> {
  if (!speciesId) return null;
  if (!isNativeFs()) return null;

  const variants = buildSpeciesKeyVariants(speciesId);
  const candidatePaths: string[] = [];

  for (const v of variants) {
    const indexedLang = audioPathByKey.get(`${v}::${lang}`);
    const indexedBase = audioPathByKey.get(v);
    if (indexedLang && !indexedLang.startsWith('idb://')) candidatePaths.push(indexedLang);
    if (indexedBase && !indexedBase.startsWith('idb://')) candidatePaths.push(indexedBase);
  }

  for (const v of variants) {
    if (lang !== 'mr') {
      candidatePaths.push(`${NATIVE_AUDIO_DIR}/${v}_${lang}.wav`);
      candidatePaths.push(`${NATIVE_AUDIO_DIR}/${v}_${lang}.pcm`);
    }
    candidatePaths.push(`${NATIVE_AUDIO_DIR}/${v}.wav`);
    candidatePaths.push(`${NATIVE_AUDIO_DIR}/${v}_mr.wav`);
    candidatePaths.push(`${NATIVE_AUDIO_DIR}/${v}.pcm`);
  }

  const uniquePaths = Array.from(new Set(candidatePaths));
  for (const relPath of uniquePaths) {
    try {
      const res = await Filesystem.readFile({
        path: relPath,
        directory: Directory.Data
      });
      if (typeof res.data === 'string' && res.data.length > 64) {
        return base64ToUint8Array(res.data);
      }
    } catch {
      // Try next candidate path
    }
  }
  return null;
}

/**
 * Resolves a playable WebView src URL for an extracted native HD species photo (synchronous fast path).
 */
export function resolveNativePhotoSrcSync(speciesId?: string): string | null {
  if (!speciesId) return null;
  for (const key of buildSpeciesKeyVariants(speciesId)) {
    const hit = photoSrcBySpeciesId.get(key);
    if (!hit) continue;
    if (hit.startsWith('native-photo://')) {
      const url = dbService.getCachedObjectUrlSync(hit);
      if (url) return url;
    } else {
      return hit;
    }
  }
  return null;
}

/**
 * Async resolver for extracted HD photo (native Filesystem URI or IndexedDB blob fallback).
 */
export async function resolveNativePhotoSrcAsync(speciesId?: string): Promise<string | null> {
  if (!speciesId) return null;
  const variants = buildSpeciesKeyVariants(speciesId);

  const syncHit = resolveNativePhotoSrcSync(speciesId);
  if (syncHit) return syncHit;

  if (isNativeFs()) {
    for (const key of variants) {
      for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
        const candidatePath = `${NATIVE_IMAGES_DIR}/${key}.${ext}`;
        try {
          await Filesystem.stat({ path: candidatePath, directory: Directory.Data });
          const uriRes = await Filesystem.getUri({ path: candidatePath, directory: Directory.Data });
          const src = Capacitor.convertFileSrc(uriRes.uri);
          if (src) {
            for (const v of variants) {
              photoSrcBySpeciesId.set(v, src);
            }
            return src;
          }
        } catch {}
      }
    }
    return null;
  }

  // Web fallback: check IndexedDB for extracted ZIP photo blob (check stored key mapping first, then variants)
  const storedKeys = new Set<string>();
  for (const key of variants) {
    const mapped = photoSrcBySpeciesId.get(key);
    if (mapped && mapped.startsWith('native-photo://')) {
      storedKeys.add(mapped);
    }
    storedKeys.add(`native-photo://${key}`);
  }

  for (const blobKey of storedKeys) {
    const blobUrl = await dbService.getOfflineImageObjectUrl(blobKey).catch(() => null);
    if (blobUrl) {
      for (const v of variants) {
        photoSrcBySpeciesId.set(v, blobUrl);
      }
      return blobUrl;
    }
  }
  return null;
}

/**
 * Resolves a bundled static media image in `public/bundled-media/images/<species_id>.jpg`
 * (checked cleanly without noisy errors).
 */
const bundledImageChecked = new Map<string, string | null>();
export async function resolveBundledStaticPhoto(speciesId?: string): Promise<string | null> {
  if (!speciesId) return null;
  const key = speciesId.trim().toLowerCase();
  if (bundledImageChecked.has(key)) {
    return bundledImageChecked.get(key) || null;
  }
  const url = `./bundled-media/images/${key}.jpg`;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.startsWith('image/')) {
      bundledImageChecked.set(key, url);
      return url;
    }
  } catch {}
  bundledImageChecked.set(key, null);
  return null;
}

/**
 * Saves a field note JSON file silently into GrassFieldNotebook/field_notes/ on native Android.
 */
export async function writeNativeFieldNoteFile(filename: string, content: string): Promise<boolean> {
  if (!isNativeFs()) return false;
  try {
    await initializeNativeFolders();
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const bytes = new TextEncoder().encode(content);
    await Filesystem.writeFile({
      path: `${NATIVE_NOTES_DIR}/${safeName}`,
      directory: Directory.Data,
      data: uint8ArrayToBase64(bytes),
      recursive: true
    });
    return true;
  } catch {
    return false;
  }
}
