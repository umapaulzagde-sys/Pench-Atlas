/**
 * Native Android Zero-Token Audio Pack Generator & Direct GitHub Release Publisher
 *
 * Bridges JavaScript <-> MainActivity.java (`window.PenchAndroidTts`) so Admins on an
 * Android phone with high-quality Google on-device voices can:
 *  1. Record compact 24 kbps AAC (.m4a) narrations for all 402+ species with ZERO AI tokens.
 *  2. Pack a standard `grass-ai-audio-<lang>-pack.zip` + `voice-manifest.json` natively on disk.
 *  3. Save the ZIP straight to Android Downloads (`Downloads/PenchAtlas/...`), OR
 *  4. Option 2 (Direct from APK): Upload the ZIP directly to GitHub Releases
 *     (`umapaulzagde-sys/Pench-Atlas`) using an optional Admin-only PAT held strictly in memory.
 */

import { GrassSpecies, Language } from '../types';
import { buildDetailedSpeciesVoiceScript } from '../utils/speciesVoiceScript';
import { formatTextForNarration } from '../utils/narrationFormatter';
import {
  getMinFullPackClipCount,
  validateFullLanguageAudioZip
} from '../utils/zipInspector';

export const DEFAULT_GITHUB_REPO = 'umapaulzagde-sys/Pench-Atlas';

export function getLanguageAudioPackMeta(lang: Language): {
  fileName: string;
  releaseTag: string;
  label: string;
} {
  if (lang === 'hi') {
    return { fileName: 'grass-ai-audio-hi-pack.zip', releaseTag: 'audio-hi-v1', label: 'Hindi (HI)' };
  }
  if (lang === 'en') {
    return { fileName: 'grass-ai-audio-en-pack.zip', releaseTag: 'audio-en-v1', label: 'English (EN)' };
  }
  return { fileName: 'grass-ai-audio-mr-pack.zip', releaseTag: 'audio-mr-v1', label: 'Marathi (MR)' };
}

interface PendingBridgeCall {
  resolve: (data: any) => void;
  reject: (err: Error) => void;
  onProgress?: (percent: number, detail: string) => void;
  timer: ReturnType<typeof setTimeout>;
}

const pendingCalls = new Map<string, PendingBridgeCall>();
let bridgeHooksInstalled = false;
let callSeq = 0;

function ensureNativeBridgeHooks(): void {
  if (bridgeHooksInstalled || typeof window === 'undefined') return;
  bridgeHooksInstalled = true;

  window.__onPenchNativeBridgeResult = (requestId: string, jsonPayload: string) => {
    const entry = pendingCalls.get(requestId);
    if (!entry) return;
    pendingCalls.delete(requestId);
    clearTimeout(entry.timer);
    try {
      const parsed = typeof jsonPayload === 'string' ? JSON.parse(jsonPayload) : jsonPayload;
      if (parsed && parsed.ok) {
        entry.resolve(parsed);
      } else {
        entry.reject(new Error(parsed?.error || 'Native Android operation failed.'));
      }
    } catch {
      entry.reject(new Error('Invalid response from Android bridge.'));
    }
  };

  window.__onPenchNativeBridgeProgress = (requestId: string, percent: number, detail: string) => {
    const entry = pendingCalls.get(requestId);
    if (!entry?.onProgress) return;
    try {
      entry.onProgress(percent, detail);
    } catch {}
  };
}

export function invokeNativeBridge<T = any>(
  invokeFn: (requestId: string) => void,
  options?: {
    timeoutMs?: number;
    onProgress?: (percent: number, detail: string) => void;
  }
): Promise<T> {
  ensureNativeBridgeHooks();
  const requestId = `pench_req_${Date.now()}_${++callSeq}`;
  const timeoutMs = options?.timeoutMs ?? 60_000;

  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      pendingCalls.delete(requestId);
      reject(new Error('Android native operation timed out.'));
    }, timeoutMs);

    pendingCalls.set(requestId, {
      resolve,
      reject,
      onProgress: options?.onProgress,
      timer
    });

    try {
      invokeFn(requestId);
    } catch (err: any) {
      pendingCalls.delete(requestId);
      clearTimeout(timer);
      reject(err instanceof Error ? err : new Error(String(err || 'Bridge call failed')));
    }
  });
}

export function hasNativeApkAudioPackBridge(): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = window.PenchAndroidTts;
  return Boolean(
    bridge &&
      typeof bridge.synthesizeToLocalAudio === 'function' &&
      typeof bridge.packExportedAudioZip === 'function' &&
      typeof bridge.uploadLocalZipToGitHubRelease === 'function'
  );
}

export function hasNativeBackupZipUploaderBridge(): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = window.PenchAndroidTts;
  return Boolean(
    bridge &&
      typeof bridge.stageUploadZipChunk === 'function' &&
      typeof bridge.uploadLocalZipToGitHubRelease === 'function'
  );
}

export function hasNativeStreamingZipExtractor(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof window.PenchAndroidTts?.downloadAndExtractZipNative === 'function';
}

export interface NativeZipExtractFileEntry {
  entryName: string;
  relPath: string;
  sizeBytes: number;
}

export interface NativeZipExtractResult {
  ok: true;
  fileCount: number;
  totalBytes: number;
  manifestText: string;
  files: NativeZipExtractFileEntry[];
}

/**
 * Streams a remote HTTPS ZIP pack directly to Android disk and extracts it via native Java
 * `ZipInputStream` (zero JS RAM overhead on budget Android phones).
 */
export async function downloadAndExtractZipOnAndroid(
  zipUrl: string,
  targetSubDir: 'ai_audio' | 'species_images',
  kind: 'audio' | 'photos',
  onProgress?: (percent: number, detail: string) => void
): Promise<NativeZipExtractResult> {
  const bridge = window.PenchAndroidTts;
  if (!bridge?.downloadAndExtractZipNative) {
    throw new Error('Native Android ZIP extractor is unavailable in this build.');
  }
  return invokeNativeBridge<NativeZipExtractResult>(
    (reqId) => bridge.downloadAndExtractZipNative!(reqId, zipUrl, targetSubDir, kind),
    { timeoutMs: 10 * 60 * 1000, onProgress }
  );
}

export interface ApkGeneratedAudioZipInfo {
  lang: Language;
  zipRelPath: string;
  assetName: string;
  releaseTag: string;
  fileCount: number;
  totalSpeciesCount: number;
  isFullPack: boolean;
  sizeBytes: number;
  generatedAt: number;
}

export interface ApkAudioPackProgress {
  phase: 'synthesizing' | 'packing' | 'done' | 'cancelled' | 'error';
  processed: number;
  total: number;
  percent: number;
  currentLabel: string;
  generatedCount: number;
  failedCount: number;
}

const APK_EXPORT_RECORDED_KEY = 'pench_apk_phone_audio_recorded_v1';
const APK_LAST_GENERATED_ZIP_KEY = 'pench_apk_last_generated_zip_v2';

function readRecordedMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(APK_EXPORT_RECORDED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeRecordedMap(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(APK_EXPORT_RECORDED_KEY, JSON.stringify(map));
  } catch {}
}

function saveGeneratedZipMeta(info: ApkGeneratedAudioZipInfo): void {
  try {
    const raw = localStorage.getItem(APK_LAST_GENERATED_ZIP_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, ApkGeneratedAudioZipInfo>) : {};
    map[info.lang] = info;
    localStorage.setItem(APK_LAST_GENERATED_ZIP_KEY, JSON.stringify(map));
  } catch {}
}

/**
 * Restores previously generated on-phone audio ZIP info for a language if it still exists on disk.
 */
export function checkExistingApkGeneratedZip(
  lang: Language,
  totalSpeciesCount: number
): ApkGeneratedAudioZipInfo | null {
  try {
    const langCfg = getLanguageAudioPackMeta(lang);
    const zipRelPath = `ai_audio_export/${langCfg.fileName}`;
    const raw = localStorage.getItem(APK_LAST_GENERATED_ZIP_KEY);
    const savedMap = raw ? (JSON.parse(raw) as Record<string, ApkGeneratedAudioZipInfo>) : {};
    const saved = savedMap[lang];

    const bridge = typeof window !== 'undefined' ? window.PenchAndroidTts : undefined;
    if (bridge?.getLocalFileInfo) {
      const parsed = JSON.parse(bridge.getLocalFileInfo(zipRelPath) || '{}');
      if (!parsed?.exists || !parsed?.sizeBytes) {
        return null;
      }
      const recordedCount = getApkRecordedSpeciesCount(lang);
      const fileCount = Math.max(saved?.fileCount || 0, recordedCount);
      const minFull = getMinFullPackClipCount(totalSpeciesCount);
      return {
        lang,
        zipRelPath,
        assetName: langCfg.fileName,
        releaseTag: langCfg.releaseTag,
        fileCount,
        totalSpeciesCount,
        isFullPack: fileCount >= minFull,
        sizeBytes: Number(parsed.sizeBytes) || saved?.sizeBytes || 0,
        generatedAt: Number(parsed.lastModified) || saved?.generatedAt || Date.now()
      };
    }

    if (saved && saved.sizeBytes > 100) {
      const minFull = getMinFullPackClipCount(totalSpeciesCount);
      return {
        ...saved,
        totalSpeciesCount,
        isFullPack: saved.fileCount >= minFull
      };
    }
  } catch {}
  return null;
}

export function getApkRecordedSpeciesCount(lang: Language): number {
  const map = readRecordedMap();
  return Array.isArray(map[lang]) ? map[lang].length : 0;
}

export function clearApkRecordedHistory(lang?: Language): void {
  if (!lang) {
    writeRecordedMap({});
    try {
      localStorage.removeItem(APK_LAST_GENERATED_ZIP_KEY);
    } catch {}
    return;
  }
  const map = readRecordedMap();
  delete map[lang];
  writeRecordedMap(map);
  try {
    const raw = localStorage.getItem(APK_LAST_GENERATED_ZIP_KEY);
    if (raw) {
      const savedMap = JSON.parse(raw);
      delete savedMap[lang];
      localStorage.setItem(APK_LAST_GENERATED_ZIP_KEY, JSON.stringify(savedMap));
    }
  } catch {}
}

/**
 * Generates a FULL offline Voice Pack ZIP directly on the Admin's Android phone using
 * Google on-device neural voices (0 AI tokens, smooth 1.0x speed, Devanagari scientific phonetics,
 * compressed 24 kbps mono AAC .m4a).
 */
export async function generatePhoneAudioPackOnApk(params: {
  speciesList: GrassSpecies[];
  lang: Language;
  scope: 'missing_or_new' | 'all';
  isCancelled: () => boolean;
  isPaused: () => boolean;
  onProgress: (p: ApkAudioPackProgress) => void;
}): Promise<ApkGeneratedAudioZipInfo | null> {
  const { speciesList, lang, scope, isCancelled, isPaused, onProgress } = params;
  const bridge = window.PenchAndroidTts;
  if (!bridge?.synthesizeToLocalAudio || !bridge?.packExportedAudioZip) {
    throw new Error(
      'Native phone audio recorder requires the latest APK build. Rebuild the APK via GitHub Actions first.'
    );
  }

  const localeTag = lang === 'hi' ? 'hi-IN' : lang === 'en' ? 'en-IN' : 'mr-IN';
  const exportDirRel = `ai_audio_export/${lang}`;
  const langCfg = getLanguageAudioPackMeta(lang);
  const outputZipRel = `ai_audio_export/${langCfg.fileName}`;

  const recordedMap = readRecordedMap();
  const alreadySet = new Set<string>(
    scope === 'all' ? [] : Array.isArray(recordedMap[lang]) ? recordedMap[lang] : []
  );

  const targets =
    scope === 'all'
      ? speciesList
      : speciesList.filter((sp) => !alreadySet.has(sp.id.toLowerCase()));

  const total = targets.length;
  let generatedCount = 0;
  let failedCount = 0;
  const manifestFiles: Array<{
    fileName: string;
    speciesId: string;
    scientificName: string;
    lang: Language;
    voice: string;
    sizeBytes: number;
  }> = [];

  if (scope === 'missing_or_new' && alreadySet.size > 0) {
    for (const sp of speciesList) {
      if (alreadySet.has(sp.id.toLowerCase())) {
        const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
        const clipStem = lang === 'mr' ? safeId : `${safeId}_${lang}`;
        manifestFiles.push({
          fileName: `audio/${clipStem}.m4a`,
          speciesId: sp.id,
          scientificName: sp.scientificName,
          lang,
          voice: 'GoogleOnDeviceNeural',
          sizeBytes: 0
        });
      }
    }
  }

  for (let i = 0; i < targets.length; i++) {
    while (isPaused() && !isCancelled()) {
      await new Promise((r) => setTimeout(r, 350));
    }
    if (isCancelled()) {
      onProgress({
        phase: 'cancelled',
        processed: i,
        total,
        percent: total > 0 ? Math.round((i / total) * 90) : 0,
        currentLabel: 'Paused / cancelled — recorded clips are preserved.',
        generatedCount,
        failedCount
      });
      return null;
    }

    const sp = targets[i];
    const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const clipStem = lang === 'mr' ? safeId : `${safeId}_${lang}`;
    const displayName = lang === 'en' ? sp.englishName : sp.marathiName;

    onProgress({
      phase: 'synthesizing',
      processed: i,
      total,
      percent: total > 0 ? Math.min(90, Math.round((i / total) * 90)) : 5,
      currentLabel: `${displayName} (${i + 1}/${total})`,
      generatedCount,
      failedCount
    });

    try {
      const voiceScript = buildDetailedSpeciesVoiceScript(sp, lang);
      const rawScript = voiceScript.fullScript || `${displayName}. ${sp.scientificName}.`;
      const spokenText = formatTextForNarration(rawScript, lang, {
        applyOfflinePhonetics: true,
        insertBinomialPause: true,
        speciesTitle: displayName
      });

      const synthRes = await invokeNativeBridge<{
        ok: true;
        relPath: string;
        fileName: string;
        ext: string;
        sizeBytes: number;
      }>(
        (reqId) =>
          bridge.synthesizeToLocalAudio!(
            reqId,
            spokenText,
            localeTag,
            1.0,
            `${exportDirRel}/${clipStem}`
          ),
        { timeoutMs: 55_000 }
      );

      generatedCount += 1;
      alreadySet.add(sp.id.toLowerCase());
      recordedMap[lang] = Array.from(alreadySet);
      if (generatedCount % 5 === 0 || i === targets.length - 1) {
        writeRecordedMap(recordedMap);
      }

      manifestFiles.push({
        fileName: `audio/${synthRes.fileName}`,
        speciesId: sp.id,
        scientificName: sp.scientificName,
        lang,
        voice: 'GoogleOnDeviceNeural',
        sizeBytes: synthRes.sizeBytes
      });
    } catch {
      failedCount += 1;
    }
  }

  writeRecordedMap(recordedMap);

  onProgress({
    phase: 'packing',
    processed: total,
    total,
    percent: 94,
    currentLabel: `Packing ${langCfg.fileName}...`,
    generatedCount,
    failedCount
  });

  const minFull = getMinFullPackClipCount(speciesList.length);
  const isFullPackEstimate = manifestFiles.length >= minFull;

  const manifestJson = JSON.stringify(
    {
      packVersion: 3,
      mode: isFullPackEstimate ? 'full' : 'partial',
      isPartialUpdate: !isFullPackEstimate,
      lang,
      voice: 'GoogleOnDeviceNeural',
      generatedOn: 'android-phone-zero-token',
      generatedAt: new Date().toISOString(),
      totalClips: manifestFiles.length,
      totalSpeciesCount: speciesList.length,
      files: manifestFiles
    },
    null,
    2
  );

  const packRes = await invokeNativeBridge<{
    ok: true;
    zipRelPath: string;
    fileCount: number;
    sizeBytes: number;
  }>(
    (reqId) => bridge.packExportedAudioZip!(reqId, exportDirRel, manifestJson, outputZipRel),
    { timeoutMs: 3 * 60 * 1000 }
  );

  const isFullPack = packRes.fileCount >= minFull;

  onProgress({
    phase: 'done',
    processed: total,
    total,
    percent: 100,
    currentLabel: `Ready: ${langCfg.fileName} (${packRes.fileCount}/${speciesList.length} clips)`,
    generatedCount,
    failedCount
  });

  const info: ApkGeneratedAudioZipInfo = {
    lang,
    zipRelPath: packRes.zipRelPath,
    assetName: langCfg.fileName,
    releaseTag: langCfg.releaseTag,
    fileCount: packRes.fileCount,
    totalSpeciesCount: speciesList.length,
    isFullPack,
    sizeBytes: packRes.sizeBytes,
    generatedAt: Date.now()
  };
  saveGeneratedZipMeta(info);
  return info;
}

/**
 * Copies a generated local APK ZIP to Android `Downloads/PenchAtlas/` with zero storage permissions.
 */
export async function saveApkZipToDownloads(
  zipRelPath: string,
  displayName: string
): Promise<{ savedPath: string; sizeBytes: number }> {
  const bridge = window.PenchAndroidTts;
  if (!bridge?.saveExportedZipToDownloads) {
    throw new Error('Downloads export requires the latest APK build.');
  }
  return invokeNativeBridge<{ ok: true; savedPath: string; sizeBytes: number }>(
    (reqId) => bridge.saveExportedZipToDownloads!(reqId, zipRelPath, displayName),
    { timeoutMs: 90_000 }
  );
}

/**
 * Option 2 (Direct from APK): Streams a local APK ZIP file directly to GitHub Releases
 * using an Admin-entered PAT (held strictly in memory, never stored, never logged).
 * Automatically deletes all previous published assets of THAT specific language ONLY.
 */
export async function publishLocalApkZipToGitHubDirect(params: {
  zipRelPath: string;
  repo?: string;
  tag: string;
  assetName: string;
  releaseTitle: string;
  releaseNotes?: string;
  githubPat: string;
  onProgress?: (percent: number, detail: string) => void;
}): Promise<{
  downloadUrl: string;
  sizeBytes: number;
  tag: string;
  assetName: string;
  deletedOldCount?: number;
}> {
  const {
    zipRelPath,
    repo = DEFAULT_GITHUB_REPO,
    tag,
    assetName,
    releaseTitle,
    releaseNotes = 'Full language audio pack published directly from Pench Atlas Admin.',
    githubPat,
    onProgress
  } = params;

  const cleanPat = githubPat.trim();
  if (cleanPat.length < 10) {
    throw new Error('Please enter a valid GitHub Personal Access Token (Contents: Read & Write).');
  }
  if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(repo.trim())) {
    throw new Error('Invalid GitHub repository format.');
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(tag.trim())) {
    throw new Error('Invalid release tag format.');
  }
  if (tag.trim() === 'audio-update-v1' || tag.trim() === 'audio-v1') {
    throw new Error('Partial or mixed audio publishing is disabled. Publish a full language pack only.');
  }
  if (!/^[a-zA-Z0-9._-]+\.zip$/i.test(assetName.trim())) {
    throw new Error('Invalid ZIP filename.');
  }

  const bridge = window.PenchAndroidTts;
  if (!bridge?.uploadLocalZipToGitHubRelease) {
    throw new Error('Direct APK GitHub upload requires the latest APK build.');
  }

  return invokeNativeBridge<{
    ok: true;
    downloadUrl: string;
    sizeBytes: number;
    tag: string;
    assetName: string;
    deletedOldCount?: number;
  }>(
    (reqId) =>
      bridge.uploadLocalZipToGitHubRelease!(
        reqId,
        zipRelPath,
        repo.trim(),
        tag.trim(),
        assetName.trim(),
        releaseTitle,
        releaseNotes,
        cleanPat
      ),
    { timeoutMs: 10 * 60 * 1000, onProgress }
  );
}

function uint8ToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Publishes ANY full-language backup `.zip` File or Blob (generated on phone or PC) to GitHub Releases:
 *  1. Strictly validates via Central Directory that it is a FULL pack for `lang` ONLY (blocks partial packs & wrong language!).
 *  2. On Desktop/Web: streams in 6 MB chunks via `/api/admin/publish-github-release/*` (0 CORS errors, supports Admin PAT or server Secret).
 *  3. On Native Android APK: streams in 1.5 MB chunks to confined native staging + Java HttpURLConnection (0 CORS errors, 0 RAM spikes).
 *  4. Automatically deletes previously published asset(s) of THAT language ONLY (never touches other languages).
 */
export async function publishFullLanguageBackupZipToGitHub(params: {
  fileOrBlob: File | Blob;
  fileName?: string;
  lang: Language;
  totalSpeciesCount: number;
  adminBearerToken?: string | null;
  githubPat?: string;
  repo?: string;
  onProgress?: (percent: number, detail: string) => void;
}): Promise<{
  downloadUrl: string;
  tag: string;
  assetName: string;
  audioClipCount: number;
  sizeBytes: number;
  deletedOldCount: number;
}> {
  const {
    fileOrBlob,
    fileName,
    lang,
    totalSpeciesCount,
    adminBearerToken,
    githubPat = '',
    repo = DEFAULT_GITHUB_REPO,
    onProgress
  } = params;

  const langCfg = getLanguageAudioPackMeta(lang);
  onProgress?.(3, `Validating full ${langCfg.label} audio ZIP...`);

  const validation = await validateFullLanguageAudioZip(
    fileOrBlob,
    lang,
    totalSpeciesCount,
    fileName || (fileOrBlob instanceof File ? fileOrBlob.name : langCfg.fileName)
  );
  if (!validation.ok) {
    throw new Error(validation.reason || 'Only complete full language audio packs can be published.');
  }

  const audioClipCount = validation.summary.audioClipCount;
  const cleanPat = githubPat.trim();

  // Route A: Server-proxied chunked upload (Desktop / Web Preview — zero CORS, supports PAT or server GITHUB_TOKEN)
  if (adminBearerToken) {
    const CHUNK_SIZE = 6 * 1024 * 1024;
    const totalBytes = fileOrBlob.size;
    const totalChunks = Math.max(1, Math.ceil(totalBytes / CHUNK_SIZE));
    const baseHeaders: Record<string, string> = {
      Authorization: `Bearer ${adminBearerToken}`
    };
    if (cleanPat.length >= 10) {
      baseHeaders['X-GitHub-Token'] = cleanPat;
    }

    onProgress?.(8, `Initializing ${langCfg.label} full-pack upload (${audioClipCount} clips)...`);
    const initResp = await fetch('/api/admin/publish-github-release/init', {
      method: 'POST',
      headers: {
        ...baseHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        releaseTag: langCfg.releaseTag,
        fileName: langCfg.fileName,
        totalBytes,
        totalChunks,
        expectedSpeciesCount: totalSpeciesCount
      })
    });
    const initData = await initResp.json().catch(() => ({}));
    if (!initResp.ok || !initData?.uploadId) {
      throw new Error(
        initData?.error ||
          `Could not start upload (HTTP ${initResp.status}). Paste your GitHub PAT or set GITHUB_TOKEN in Secrets.`
      );
    }

    const uploadId: string = initData.uploadId;
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(totalBytes, start + CHUNK_SIZE);
      const slice = fileOrBlob.slice(start, end);
      const pct = 10 + Math.round(((i + 1) / totalChunks) * 72);
      onProgress?.(pct, `Uploading part ${i + 1}/${totalChunks} (${pct}%)...`);

      let chunkOk = false;
      let lastErr = '';
      for (let attempt = 0; attempt < 2; attempt++) {
        const chunkResp = await fetch('/api/admin/publish-github-release/chunk', {
          method: 'POST',
          headers: {
            ...baseHeaders,
            'Content-Type': 'application/octet-stream',
            'X-Upload-Id': uploadId,
            'X-Chunk-Index': String(i)
          },
          body: slice
        });
        if (chunkResp.ok) {
          chunkOk = true;
          break;
        }
        const errJson = await chunkResp.json().catch(() => ({}));
        lastErr = errJson?.error || `Chunk ${i + 1} failed (HTTP ${chunkResp.status}).`;
        if (chunkResp.status < 500 && chunkResp.status !== 429) break;
        await new Promise((r) => setTimeout(r, 700));
      }
      if (!chunkOk) {
        throw new Error(lastErr || 'Chunk upload failed.');
      }
    }

    onProgress?.(
      88,
      `Replacing old ${langCfg.label} release on GitHub (${langCfg.releaseTag})...`
    );
    const completeResp = await fetch('/api/admin/publish-github-release/complete', {
      method: 'POST',
      headers: {
        ...baseHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ uploadId })
    });
    const completeData = await completeResp.json().catch(() => ({}));
    if (!completeResp.ok) {
      throw new Error(completeData?.error || `GitHub publish failed (HTTP ${completeResp.status}).`);
    }

    onProgress?.(100, `Published full ${langCfg.label} pack live to GitHub (${langCfg.releaseTag})!`);
    return {
      downloadUrl:
        completeData.downloadUrl ||
        `https://github.com/${repo}/releases/download/${langCfg.releaseTag}/${langCfg.fileName}`,
      tag: langCfg.releaseTag,
      assetName: langCfg.fileName,
      audioClipCount: Number(completeData.audioClipCount || audioClipCount),
      sizeBytes: totalBytes,
      deletedOldCount: Number(completeData.deletedOldCount || 0)
    };
  }

  // Route B: Native Android APK Direct Upload via confined chunk staging + Java HttpURLConnection (0 CORS!)
  const bridge = typeof window !== 'undefined' ? window.PenchAndroidTts : undefined;
  if (bridge?.stageUploadZipChunk && bridge?.uploadLocalZipToGitHubRelease) {
    if (cleanPat.length < 10) {
      throw new Error('Enter your GitHub Personal Access Token (Contents: Read & Write) first.');
    }

    const stagedRelPath = `upload_staging/full_${lang}_${Date.now()}.zip`;
    const STAGE_CHUNK = 1.5 * 1024 * 1024; // 1.5 MB slices for smooth Android WebView bridge transfer
    const totalBytes = fileOrBlob.size;
    const totalChunks = Math.max(1, Math.ceil(totalBytes / STAGE_CHUNK));

    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * STAGE_CHUNK;
        const end = Math.min(totalBytes, start + STAGE_CHUNK);
        const ab = await fileOrBlob.slice(start, end).arrayBuffer();
        const b64 = uint8ToBase64(new Uint8Array(ab));
        const pct = 8 + Math.round(((i + 1) / totalChunks) * 32);
        onProgress?.(pct, `Preparing backup ZIP on device (${i + 1}/${totalChunks})...`);
        await invokeNativeBridge(
          (reqId) => bridge.stageUploadZipChunk!(reqId, stagedRelPath, b64, i > 0),
          { timeoutMs: 60_000 }
        );
      }

      const res = await publishLocalApkZipToGitHubDirect({
        zipRelPath: stagedRelPath,
        repo,
        tag: langCfg.releaseTag,
        assetName: langCfg.fileName,
        releaseTitle: `Pench Atlas Full Voice Pack — ${langCfg.label}`,
        releaseNotes: `Complete full ${langCfg.label} offline voice pack (${audioClipCount} species clips) published from Pench Atlas Admin.`,
        githubPat: cleanPat,
        onProgress: (nativePct, detail) => {
          const mappedPct = 40 + Math.round((nativePct / 100) * 60);
          onProgress?.(mappedPct, detail);
        }
      });

      return {
        downloadUrl: res.downloadUrl,
        tag: res.tag,
        assetName: res.assetName,
        audioClipCount,
        sizeBytes: res.sizeBytes,
        deletedOldCount: Number(res.deletedOldCount || 0)
      };
    } finally {
      try {
        bridge.deleteLocalStagedFile?.(stagedRelPath);
      } catch {}
    }
  }

  throw new Error(
    'Direct GitHub upload requires either Desktop Web Preview (unlocked Admin session) or the latest rebuilt Android APK.'
  );
}

