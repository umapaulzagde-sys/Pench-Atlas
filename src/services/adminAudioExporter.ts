/**
 * Admin Batch AI Voice ZIP Exporter (Web / AI Studio Preview ONLY)
 *
 * - Strictly locked to the user's favourite Kore AI voice persona (Madhuca documentary style)
 * - Runs as a resilient module-level singleton so React re-renders or closing the About dialog
 *   NEVER cancel an active export mid-run!
 * - Supports Full Pack AND Partial Update ZIP export (New/Missing Only, Community Added Only,
 *   or By Category) + Marathi-only / English-only / Bilingual selection + Download Partial Anytime.
 * - Uses memory-safe STORE ZIP mode (prevents browser OOM crashes on large WAV archives),
 *   automatic retry on transient TTS cooldowns, and tracks exported species IDs cleanly.
 *
 * NEVER runs inside the standalone Android APK.
 */

import JSZip from 'jszip';
import { coreGrassSpecies } from '../data/grasses';
import { GrassSpecies, Language } from '../types';
import { buildDetailedSpeciesVoiceScript } from '../utils/speciesVoiceScript';
import { pcm16ToWavBytes, wavOrPcmToRawPcm } from '../utils/wavAudioHelper';
import {
  forEachOfflineVoiceClip,
  getOfflineVoiceClip,
  saveOfflineVoiceClip
} from './offlineVoiceVault';
import { isAdminWebPreviewMode } from '../config/offlineMediaConfig';
import { ExportedZipSlot, saveExportedZipToVault, ZIP_SLOT_CONFIG } from './exportedZipVault';
import { extractAudioZipBuffer } from './nativeStorage';

export type AudioExportScope =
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

export interface AdminAudioExportProgress {
  status: 'idle' | 'running' | 'paused' | 'packing' | 'done' | 'cancelled' | 'error';
  scope: AudioExportScope;
  completed: number;
  succeeded: number;
  skipped: number;
  total: number;
  currentSpeciesName: string;
  currentLang: Language;
  percent: number;
  message: string;
  zipFilename: string;
  hasBufferedFiles: boolean;
  pauseReason?: 'manual' | 'daily_quota' | 'rate_limit' | 'missing_api_key' | 'service_error';
}

export interface AdminAudioExportController {
  pause: () => void;
  resume: () => void;
  cancel: () => void;
  downloadCurrentZip: () => Promise<boolean>;
}

export interface VoiceManifestEntry {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  englishName: string;
  lang: Language;
  fileName: string;
  voicePersona: 'Kore';
  sampleRate: 24000;
  bytes: number;
}

const FAVOURITE_VOICE_PERSONA = 'Kore' as const;
const EXPORTED_AUDIO_HISTORY_KEY = 'pench_exported_audio_keys_v1';

type ProgressListener = (progress: AdminAudioExportProgress | null) => void;

type FetchKoreFailureReason =
  | 'daily_quota'
  | 'missing_api_key'
  | 'quota_cooldown'
  | 'service_unavailable'
  | 'cancelled'
  | 'paused'
  | 'empty_script';

type FetchKoreResult =
  | { ok: true; pcm: Uint8Array; fromCache: boolean }
  | { ok: false; reason: FetchKoreFailureReason; retryAfterSec?: number; detail?: string };

function readExportedAudioKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(EXPORTED_AUDIO_HISTORY_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveExportedAudioKeys(keys: Set<string>): void {
  try {
    localStorage.setItem(EXPORTED_AUDIO_HISTORY_KEY, JSON.stringify(Array.from(keys)));
  } catch {}
}

export function getExportedAudioHistoryCount(): number {
  return readExportedAudioKeys().size;
}

export function clearExportedAudioHistory(): void {
  try {
    localStorage.removeItem(EXPORTED_AUDIO_HISTORY_KEY);
  } catch {}
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  void import('../utils/nativeFileExport').then(({ saveOrDownloadBlob }) =>
    saveOrDownloadBlob(blob, filename)
  );
}

function filterSpeciesByScope(
  allTaxa: GrassSpecies[],
  scope: AudioExportScope,
  languages: Language[],
  exportedKeys: Set<string>
): Array<{ sp: GrassSpecies; lang: Language }> {
  const jobs: Array<{ sp: GrassSpecies; lang: Language }> = [];
  for (const sp of allTaxa) {
    if (scope === 'community_only') {
      if (!(sp.addedByUserId || sp.createdAt || sp.isDynamicallyLoaded)) continue;
    } else if (scope !== 'all' && scope !== 'missing_or_new') {
      const spType = sp.plantType || 'grass';
      if (spType !== scope) continue;
    }

    for (const lang of languages) {
      if (scope === 'missing_or_new' && exportedKeys.has(`${sp.id}::${lang}`)) {
        continue;
      }
      jobs.push({ sp, lang });
    }
  }
  return jobs;
}

// Persistent module-level singleton state so closing/re-rendering modals NEVER cancels exports
let activeController: AdminAudioExportController | null = null;
let currentSnapshot: AdminAudioExportProgress | null = null;
const listeners = new Set<ProgressListener>();

function emitSnapshot(snap: AdminAudioExportProgress | null): void {
  currentSnapshot = snap;
  listeners.forEach((fn) => {
    try {
      fn(snap);
    } catch {}
  });
}

export function getAdminAudioExportSnapshot(): AdminAudioExportProgress | null {
  return currentSnapshot;
}

export function getActiveAdminAudioExportController(): AdminAudioExportController | null {
  return activeController;
}

export function subscribeAdminAudioExport(listener: ProgressListener): () => void {
  listeners.add(listener);
  listener(currentSnapshot);
  return () => {
    listeners.delete(listener);
  };
}

async function waitSecondsInterruptible(
  seconds: number,
  isStopped: () => boolean,
  onTick?: (remainingSec: number) => void
): Promise<boolean> {
  for (let rem = Math.max(1, Math.ceil(seconds)); rem > 0; rem--) {
    if (isStopped()) return false;
    onTick?.(rem);
    for (let step = 0; step < 5; step++) {
      if (isStopped()) return false;
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  return !isStopped();
}

async function fetchKorePcmWithRetry(
  sp: GrassSpecies,
  lang: Language,
  isCancelled: () => boolean,
  isPaused: () => boolean,
  onWaitTick?: (remainingSec: number, reason: string) => void,
  adminBearerToken?: string | null
): Promise<FetchKoreResult> {
  // 1. Reuse existing Kore clip from local IndexedDB vault immediately (0ms, zero quota)
  const cached = await getOfflineVoiceClip(sp.id, lang, FAVOURITE_VOICE_PERSONA);
  if (cached && cached.byteLength > 200) {
    return { ok: true, pcm: cached, fromCache: true };
  }

  const script = buildDetailedSpeciesVoiceScript(sp, lang);
  const cleanScript = (script.fullScript || '').trim();
  if (!cleanScript) {
    return { ok: false, reason: 'empty_script' };
  }

  // 2. Synthesize via AI Studio preview server strictly locked to Kore voice with smart cooldown handling
  let lastDetail = '';
  for (let attempt = 0; attempt < 3; attempt++) {
    if (isCancelled()) return { ok: false, reason: 'cancelled' };
    if (isPaused()) return { ok: false, reason: 'paused' };

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminBearerToken) {
        headers.Authorization = `Bearer ${adminBearerToken}`;
      }
      const resp = await fetch('/api/encyclopedia/speak-stream', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text: cleanScript,
          lang,
          voiceName: FAVOURITE_VOICE_PERSONA,
          cacheId: sp.id
        }),
        signal: AbortSignal.timeout(45_000)
      });

      if (resp.status === 204 || resp.headers.get('X-Voice-Fallback') === 'device') {
        const rawReason = (resp.headers.get('X-Voice-Reason') || 'quota_cooldown').trim();
        const retrySec = Math.max(5, Number(resp.headers.get('X-Retry-After-Sec') || 45));
        const detail = (resp.headers.get('X-Voice-Detail') || '').trim();
        lastDetail = detail;

        if (rawReason === 'daily_quota') {
          return {
            ok: false,
            reason: 'daily_quota',
            retryAfterSec: retrySec,
            detail: detail || 'Gemini Free Tier daily TTS quota reached.'
          };
        }
        if (rawReason === 'missing_api_key') {
          return {
            ok: false,
            reason: 'missing_api_key',
            detail: detail || 'GEMINI_API_KEY is not configured on the server.'
          };
        }
        if (rawReason === 'quota_cooldown') {
          // If cooldown is > 95s (e.g. long quota window), pause cleanly instead of stalling silently
          if (retrySec > 95) {
            return {
              ok: false,
              reason: 'daily_quota',
              retryAfterSec: retrySec,
              detail: detail || `TTS quota cooldown (${retrySec}s).`
            };
          }
          if (attempt < 2) {
            const completedWait = await waitSecondsInterruptible(
              retrySec + 2,
              () => isCancelled() || isPaused(),
              (rem) => onWaitTick?.(rem, 'Rate limit cooldown')
            );
            if (!completedWait) {
              return { ok: false, reason: isCancelled() ? 'cancelled' : 'paused' };
            }
            continue;
          }
          return {
            ok: false,
            reason: 'quota_cooldown',
            retryAfterSec: retrySec,
            detail: detail || 'Gemini TTS per-minute rate limit active.'
          };
        }

        // service_unavailable
        if (attempt < 1) {
          const completedWait = await waitSecondsInterruptible(
            3,
            () => isCancelled() || isPaused(),
            (rem) => onWaitTick?.(rem, 'Retrying TTS')
          );
          if (!completedWait) {
            return { ok: false, reason: isCancelled() ? 'cancelled' : 'paused' };
          }
          continue;
        }
        return {
          ok: false,
          reason: 'service_unavailable',
          detail: detail || 'Gemini TTS service temporarily unavailable.'
        };
      }

      if (resp.ok) {
        const buf = await resp.arrayBuffer();
        if (buf.byteLength > 200) {
          const bytes = new Uint8Array(buf);
          const extracted = wavOrPcmToRawPcm(bytes);
          await saveOfflineVoiceClip(sp.id, lang, FAVOURITE_VOICE_PERSONA, extracted.pcm).catch(() => {});
          const cacheHeader = (resp.headers.get('X-Audio-Cached') || '').toLowerCase();
          const fromCache = cacheHeader === 'true' || cacheHeader === 'disk' || cacheHeader === 'disk-fallback';
          return { ok: true, pcm: extracted.pcm, fromCache };
        }
      } else {
        lastDetail = `HTTP ${resp.status}`;
      }
    } catch (err: any) {
      lastDetail = err?.name === 'TimeoutError' ? 'TTS request timed out' : String(err?.message || 'Network error');
      if (attempt < 1 && !isCancelled() && !isPaused()) {
        await waitSecondsInterruptible(2, () => isCancelled() || isPaused());
        continue;
      }
    }
  }

  return {
    ok: false,
    reason: 'service_unavailable',
    detail: lastDetail || 'Unable to synthesize Kore audio.'
  };
}

/**
 * Starts batch generation of Marathi / Hindi / English AI Voice WAV clips (strictly Kore favourite voice).
 * Survives modal close/reopen without cancelling!
 */
export function startAdminAudioZipExport(options: {
  speciesList?: GrassSpecies[];
  languages?: Language[];
  scope?: AudioExportScope;
  maxCount?: number;
  alreadySavedKeys?: Set<string>;
  adminBearerToken?: string | null;
  onProgress?: (progress: AdminAudioExportProgress) => void;
}): AdminAudioExportController {
  // Cancel any prior run cleanly before starting a fresh run
  activeController?.cancel();

  const scope: AudioExportScope = options.scope || 'all';
  const languages: Language[] = options.languages?.length ? options.languages : ['mr', 'hi', 'en'];
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;
  const exportedKeys = readExportedAudioKeys();
  if (options.alreadySavedKeys) {
    options.alreadySavedKeys.forEach((k) => exportedKeys.add(k));
  }

  let jobs = filterSpeciesByScope(allTaxa, scope, languages, exportedKeys);
  if (options.maxCount && options.maxCount > 0 && jobs.length > options.maxCount) {
    jobs = jobs.slice(0, options.maxCount);
  }

  const isPartialRun =
    scope !== 'all' ||
    Boolean(options.maxCount && options.maxCount > 0);
  const primarySlot: ExportedZipSlot =
    isPartialRun
      ? 'audio_update'
      : languages.length === 1
      ? languages[0] === 'hi'
        ? 'audio_hi'
        : languages[0] === 'en'
        ? 'audio_en'
        : 'audio_mr'
      : 'audio_full';
  const zipFilename = ZIP_SLOT_CONFIG[primarySlot].filename;

  let paused = false;
  let cancelled = false;
  let resumeResolver: (() => void) | null = null;
  let completed = 0;
  let succeeded = 0;
  let skipped = 0;

  const zip = new JSZip();
  const manifestEntries: VoiceManifestEntry[] = [];
  const totalJobs = jobs.length;

  const publish = (partial: Omit<AdminAudioExportProgress, 'scope' | 'zipFilename' | 'hasBufferedFiles'>) => {
    const snap: AdminAudioExportProgress = {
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

  const buildAndDownloadZip = async (forcePartial = false): Promise<boolean> => {
    if (manifestEntries.length === 0) return false;
    const saveAsPartial = forcePartial || isPartialRun || completed < totalJobs;
    const targetSlot: ExportedZipSlot = saveAsPartial ? 'audio_update' : primarySlot;
    const outFilename = ZIP_SLOT_CONFIG[targetSlot].filename;
    try {
      const manifest = {
        generatedAt: new Date().toISOString(),
        mode: saveAsPartial ? 'partial' : 'full',
        isPartialUpdate: saveAsPartial,
        scope,
        languages,
        voicePersona: FAVOURITE_VOICE_PERSONA,
        format: 'audio/wav',
        sampleRate: 24000,
        channels: 1,
        bitsPerSample: 16,
        totalFiles: manifestEntries.length,
        files: manifestEntries
      };
      zip.file('voice-manifest.json', JSON.stringify(manifest, null, 2));
      // Use STORE (no heavy CPU deflate) so large WAV packs assemble instantaneously without OOM crash
      const zipBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'STORE'
      });
      if (!zipBlob || zipBlob.size < 100) {
        throw new Error('Generated audio ZIP was unexpectedly empty.');
      }
      // 1. Permanently store finished ZIP in the app's IndexedDB ZIP Vault (export once only!)
      await saveExportedZipToVault(targetSlot, zipBlob, manifestEntries.length).catch(() => {});
      // 2. Auto-install into the app's offline voice pack immediately
      try {
        const ab = await zipBlob.arrayBuffer();
        await extractAudioZipBuffer(ab, `vault://${outFilename}`, undefined, {
          isPartialUpdate: saveAsPartial,
          speciesList: allTaxa
        });
      } catch {}
      // 3. Also download a local copy to the computer
      triggerBlobDownload(zipBlob, outFilename);
      saveExportedAudioKeys(exportedKeys);
      if (forcePartial && currentSnapshot) {
        publish({
          status: currentSnapshot.status,
          pauseReason: currentSnapshot.pauseReason,
          completed,
          succeeded,
          skipped,
          total: totalJobs,
          currentSpeciesName: currentSnapshot.currentSpeciesName,
          currentLang: currentSnapshot.currentLang,
          percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
          message: `Saved ${outFilename} (${manifestEntries.length} Kore WAV clips) to Downloads & Vault.`
        });
      }
      return true;
    } catch (err: any) {
      publish({
        status: 'error',
        completed,
        succeeded,
        skipped,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: languages[0] || 'mr',
        percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
        message: `ZIP packing error: ${err?.message || 'Memory limit reached — try a smaller partial batch.'}`
      });
      return false;
    }
  };

  const run = async () => {
    if (!isAdminWebPreviewMode()) {
      publish({
        status: 'error',
        completed: 0,
        succeeded: 0,
        skipped: 0,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: 'mr',
        percent: 0,
        message: 'Admin exporter is only available in desktop / AI Studio web preview mode.'
      });
      return;
    }

    if (totalJobs === 0) {
      publish({
        status: 'done',
        completed: 0,
        succeeded: 0,
        skipped: 0,
        total: 0,
        currentSpeciesName: '',
        currentLang: languages[0] || 'mr',
        percent: 100,
        message:
          scope === 'missing_or_new'
            ? 'All species audio clips are already exported! Switch scope to All or reset history to re-export.'
            : 'No matching species found for this filter.'
      });
      return;
    }

    let consecutiveLiveFailures = 0;
    let index = 0;

    while (index < jobs.length) {
      if (cancelled) break;
      await waitIfPaused();
      if (cancelled) break;

      const { sp, lang } = jobs[index];
      const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      const fileName = lang === 'mr' ? `${safeId}.wav` : `${safeId}_${lang}.wav`;
      const displayName = lang === 'en' ? sp.englishName : sp.marathiName;

      publish({
        status: 'running',
        completed,
        succeeded,
        skipped,
        total: totalJobs,
        currentSpeciesName: displayName,
        currentLang: lang,
        percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
        message: `${index + 1}/${totalJobs} · ${displayName} (${lang.toUpperCase()} · Kore)`
      });

      const result = await fetchKorePcmWithRetry(
        sp,
        lang,
        () => cancelled,
        () => paused,
        (remainingSec, waitReason) => {
          publish({
            status: 'running',
            completed,
            succeeded,
            skipped,
            total: totalJobs,
            currentSpeciesName: displayName,
            currentLang: lang,
            percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
            message: `${waitReason}: waiting ${remainingSec}s before retrying ${displayName} (${lang.toUpperCase()})...`
          });
        },
        options.adminBearerToken
      );

      if (cancelled) break;

      if (result.ok) {
        consecutiveLiveFailures = 0;
        const wavBytes = pcm16ToWavBytes(result.pcm, 24000, 1, 16);
        zip.file(fileName, wavBytes);
        manifestEntries.push({
          speciesId: sp.id,
          scientificName: sp.scientificName,
          marathiName: sp.marathiName,
          englishName: sp.englishName,
          lang,
          fileName,
          voicePersona: FAVOURITE_VOICE_PERSONA,
          sampleRate: 24000,
          bytes: wavBytes.byteLength
        });
        exportedKeys.add(`${sp.id}::${lang}`);
        saveExportedAudioKeys(exportedKeys);
        succeeded += 1;
        completed += 1;
        index += 1;

        // Gentle pacing after live Gemini TTS calls to prevent RPM rate-limit spikes; near-instant for cached clips
        if (result.fromCache) {
          await new Promise((r) => setTimeout(r, 15));
        } else {
          for (let step = 0; step < 6; step++) {
            if (cancelled || paused) break;
            await new Promise((r) => setTimeout(r, 200));
          }
        }
        continue;
      }

      if (result.reason === 'cancelled') {
        break;
      }

      if (result.reason === 'paused') {
        await waitIfPaused();
        continue;
      }

      if (result.reason === 'empty_script') {
        skipped += 1;
        completed += 1;
        index += 1;
        continue;
      }

      // Immediately auto-pause on daily Free Tier quota or missing server API key (preserve current species for Resume!)
      if (result.reason === 'daily_quota' || result.reason === 'missing_api_key') {
        paused = true;
        const readyLabel =
          succeeded > 0
            ? `${succeeded} Kore clip${succeeded === 1 ? '' : 's'} ready — tap Partial to save ZIP now, or `
            : '';
        const msg =
          result.reason === 'daily_quota'
            ? `Gemini Free Tier daily TTS quota reached. ${readyLabel}switch to a billing-enabled API key in Settings > Secrets and tap Resume.`
            : `Server GEMINI_API_KEY not configured. ${readyLabel}check Settings > Secrets and tap Resume.`;

        publish({
          status: 'paused',
          pauseReason: result.reason,
          completed,
          succeeded,
          skipped,
          total: totalJobs,
          currentSpeciesName: displayName,
          currentLang: lang,
          percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
          message: msg
        });
        await waitIfPaused();
        continue;
      }

      // Transient rate limit or service error: after 3 consecutive live failures, auto-pause instead of skipping all remaining species
      consecutiveLiveFailures += 1;
      if (consecutiveLiveFailures >= 3) {
        consecutiveLiveFailures = 0;
        paused = true;
        const detailSuffix = result.detail ? ` (${result.detail})` : '';
        publish({
          status: 'paused',
          pauseReason: result.reason === 'quota_cooldown' ? 'rate_limit' : 'service_error',
          completed,
          succeeded,
          skipped,
          total: totalJobs,
          currentSpeciesName: displayName,
          currentLang: lang,
          percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
          message: `Paused after repeated TTS failures${detailSuffix}. ${succeeded} Kore clips ready — tap Partial to save ZIP or Resume later.`
        });
        await waitIfPaused();
        continue;
      }

      skipped += 1;
      completed += 1;
      index += 1;
    }

    if (cancelled) {
      publish({
        status: 'cancelled',
        completed,
        succeeded,
        skipped,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: languages[0] || 'mr',
        percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
        message: `Stopped at ${completed}/${totalJobs} (${succeeded} Kore WAV ready — tap Save Ready to export ZIP).`
      });
      return;
    }

    publish({
      status: 'packing',
      completed,
      succeeded,
      skipped,
      total: totalJobs,
      currentSpeciesName: '',
      currentLang: languages[0] || 'mr',
      percent: 98,
      message: `Packing ${succeeded} Kore WAV files into ${zipFilename}...`
    });

    const downloaded = await buildAndDownloadZip(false);
    publish({
      status: downloaded ? 'done' : 'error',
      completed,
      succeeded,
      skipped,
      total: totalJobs,
      currentSpeciesName: '',
      currentLang: languages[0] || 'mr',
      percent: 100,
      message: downloaded
        ? `Downloaded ${zipFilename} (${succeeded} Kore WAV, ${skipped} skipped).`
        : 'No Kore audio clips were generated (check server TTS quota and retry).'
    });
  };

  const controller: AdminAudioExportController = {
    pause: () => {
      paused = true;
      publish({
        status: 'paused',
        pauseReason: 'manual',
        completed,
        succeeded,
        skipped,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: languages[0] || 'mr',
        percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
        message: `Paused (${succeeded} Kore WAV buffered — Resume or tap Partial to save ZIP).`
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
    downloadCurrentZip: () => buildAndDownloadZip(true)
  };

  activeController = controller;
  void run();
  return controller;
}

function buildSpeciesMapById(speciesList?: GrassSpecies[]): Map<string, GrassSpecies> {
  const taxa = speciesList && speciesList.length > 0 ? speciesList : coreGrassSpecies;
  const map = new Map<string, GrassSpecies>();
  for (const sp of taxa) {
    if (!sp?.id) continue;
    const raw = sp.id.trim().toLowerCase();
    const safe = raw.replace(/[^a-z0-9_-]/g, '_');
    const under = safe.replace(/-/g, '_');
    const hyph = safe.replace(/_/g, '-');
    map.set(raw, sp);
    map.set(safe, sp);
    map.set(under, sp);
    map.set(hyph, sp);
  }
  return map;
}

/**
 * Packs ALL Kore voice clips accumulated across past partial sessions & imported ZIPs inside
 * the browser's IndexedDB Voice Vault into ONE single unified ZIP — ZERO Gemini API calls used!
 * Saves the combined ZIP into its dedicated per-language Vault slot (`audio_mr` / `audio_hi` / `audio_en` / `audio_full`)
 * ready for 1-click GitHub Release publishing.
 */
export async function buildCombinedAudioZipFromVault(options: {
  speciesList?: GrassSpecies[];
  lang: 'mr' | 'hi' | 'en' | 'all';
  downloadLocal?: boolean;
  onStatus?: (msg: string) => void;
}): Promise<{ ok: boolean; slot: ExportedZipSlot; filename: string; fileCount: number; sizeBytes: number; message: string }> {
  const targetLangs: Language[] =
    options.lang === 'all' ? ['mr', 'hi', 'en'] : [options.lang];
  const slot: ExportedZipSlot =
    options.lang === 'mr'
      ? 'audio_mr'
      : options.lang === 'hi'
      ? 'audio_hi'
      : options.lang === 'en'
      ? 'audio_en'
      : 'audio_full';
  const cfg = ZIP_SLOT_CONFIG[slot];
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;
  const speciesById = buildSpeciesMapById(allTaxa);

  options.onStatus?.(`Reading accumulated ${options.lang.toUpperCase()} Kore clips from Vault...`);

  const zip = new JSZip();
  const manifestEntries: VoiceManifestEntry[] = [];
  const addedFiles = new Set<string>();
  const exportedKeys = readExportedAudioKeys();

  await forEachOfflineVoiceClip(FAVOURITE_VOICE_PERSONA, targetLangs, (rec) => {
    const lang = (rec.lang === 'hi' || rec.lang === 'en' ? rec.lang : 'mr') as Language;
    const rawKey = rec.speciesId.trim().toLowerCase();
    const matched =
      speciesById.get(rawKey) ||
      speciesById.get(rawKey.replace(/[^a-z0-9_-]/g, '_')) ||
      speciesById.get(rawKey.replace(/[^a-z0-9]+/g, '_'));
    const canonicalId = matched?.id || rec.speciesId;
    const safeId = canonicalId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const fileName = lang === 'mr' ? `${safeId}.wav` : `${safeId}_${lang}.wav`;
    if (addedFiles.has(fileName)) return;

    const bytes = new Uint8Array(rec.pcmBuffer);
    if (bytes.byteLength < 200) return;
    const extracted = wavOrPcmToRawPcm(bytes);
    const wavBytes = pcm16ToWavBytes(extracted.pcm, extracted.sampleRate || 24000, 1, 16);

    zip.file(fileName, wavBytes);
    addedFiles.add(fileName);
    exportedKeys.add(`${canonicalId}::${lang}`);
    manifestEntries.push({
      speciesId: canonicalId,
      scientificName: matched?.scientificName || canonicalId,
      marathiName: matched?.marathiName || canonicalId,
      englishName: matched?.englishName || canonicalId,
      lang,
      fileName,
      voicePersona: FAVOURITE_VOICE_PERSONA,
      sampleRate: 24000,
      bytes: wavBytes.byteLength
    });
  });

  if (manifestEntries.length === 0) {
    return {
      ok: false,
      slot,
      filename: cfg.filename,
      fileCount: 0,
      sizeBytes: 0,
      message: `No saved ${options.lang.toUpperCase()} Kore clips in Vault yet. Export a batch or merge partial ZIPs first.`
    };
  }

  options.onStatus?.(`Packing ${manifestEntries.length} Kore WAV clips into ${cfg.filename}...`);
  const manifest = {
    generatedAt: new Date().toISOString(),
    mode: 'full',
    isPartialUpdate: false,
    scope: 'all',
    languages: targetLangs,
    voicePersona: FAVOURITE_VOICE_PERSONA,
    format: 'audio/wav',
    sampleRate: 24000,
    channels: 1,
    bitsPerSample: 16,
    totalFiles: manifestEntries.length,
    files: manifestEntries
  };
  zip.file('voice-manifest.json', JSON.stringify(manifest, null, 2));

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE'
  });

  await saveExportedZipToVault(slot, zipBlob, manifestEntries.length);
  saveExportedAudioKeys(exportedKeys);

  if (options.downloadLocal) {
    triggerBlobDownload(zipBlob, cfg.filename);
  }

  const mb = (zipBlob.size / (1024 * 1024)).toFixed(1);
  return {
    ok: true,
    slot,
    filename: cfg.filename,
    fileCount: manifestEntries.length,
    sizeBytes: zipBlob.size,
    message: `Packed ${manifestEntries.length} ${options.lang.toUpperCase()} Kore clips into ${cfg.filename} (${mb} MB) — ready to Publish!`
  };
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export interface ServerAudioBankLangInfo {
  count: number;
  sizeBytes: number;
  speciesIds: string[];
}

export interface ServerAudioBankStatus {
  total: number;
  totalBytes: number;
  byLang: {
    mr: ServerAudioBankLangInfo;
    hi: ServerAudioBankLangInfo;
    en: ServerAudioBankLangInfo;
  };
}

/**
 * Fetches live counts and saved species IDs from the Server Publisher Audio Bank
 * and syncs them into local Exported History so "New / Missing" automatically skips them.
 */
export async function fetchServerAudioBankStatus(
  adminBearerToken: string,
  speciesList?: GrassSpecies[]
): Promise<ServerAudioBankStatus | null> {
  if (!adminBearerToken) return null;
  try {
    const resp = await fetch('/api/admin/audio-bank/status', {
      headers: { Authorization: `Bearer ${adminBearerToken}` }
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as ServerAudioBankStatus;
    if (!data?.byLang) return null;

    // Sync server-saved clips into Exported History so future runs never waste quota re-generating them
    const speciesById = buildSpeciesMapById(speciesList);
    const exportedKeys = readExportedAudioKeys();
    let changed = false;
    for (const lang of ['mr', 'hi', 'en'] as const) {
      for (const rawId of data.byLang[lang]?.speciesIds || []) {
        const matched = speciesById.get(rawId.toLowerCase());
        const canonical = matched?.id || rawId;
        const key = `${canonical}::${lang}`;
        if (!exportedKeys.has(key)) {
          exportedKeys.add(key);
          changed = true;
        }
      }
    }
    if (changed) saveExportedAudioKeys(exportedKeys);
    return data;
  } catch {
    return null;
  }
}

/**
 * Pushes any Kore clips currently stored in the Browser IndexedDB Vault that are not yet
 * present in the Server Publisher Audio Bank (keeps browser & server 100% unified).
 */
export async function syncBrowserVaultToServerBank(
  adminBearerToken: string,
  existingStatus?: ServerAudioBankStatus | null,
  onStatus?: (msg: string) => void
): Promise<{ synced: number; skipped: number }> {
  if (!adminBearerToken) return { synced: 0, skipped: 0 };
  const status = existingStatus || (await fetchServerAudioBankStatus(adminBearerToken));
  const serverSets: Record<'mr' | 'hi' | 'en', Set<string>> = {
    mr: new Set((status?.byLang?.mr?.speciesIds || []).map((s) => s.toLowerCase())),
    hi: new Set((status?.byLang?.hi?.speciesIds || []).map((s) => s.toLowerCase())),
    en: new Set((status?.byLang?.en?.speciesIds || []).map((s) => s.toLowerCase()))
  };

  let synced = 0;
  let skipped = 0;

  await forEachOfflineVoiceClip(FAVOURITE_VOICE_PERSONA, ['mr', 'hi', 'en'], async (rec) => {
    const lang = (rec.lang === 'hi' || rec.lang === 'en' ? rec.lang : 'mr') as 'mr' | 'hi' | 'en';
    const safeId = rec.speciesId.trim().replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    if (!safeId) return;
    if (serverSets[lang].has(safeId)) {
      skipped += 1;
      return;
    }
    const raw = new Uint8Array(rec.pcmBuffer);
    if (raw.byteLength < 200) return;
    const extracted = wavOrPcmToRawPcm(raw);
    const wavBytes = pcm16ToWavBytes(extracted.pcm, extracted.sampleRate || 24000, 1, 16);
    onStatus?.(`Syncing ${safeId} (${lang.toUpperCase()}) to Server Audio Bank...`);
    try {
      const resp = await fetch('/api/admin/audio-bank/clip', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminBearerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          speciesId: safeId,
          lang,
          audioBase64: uint8ToBase64(wavBytes)
        })
      });
      if (resp.ok) {
        serverSets[lang].add(safeId);
        synced += 1;
      }
    } catch {}
  });

  return { synced, skipped };
}

/**
 * Pulls existing published clips from GitHub Release (`audio-mr-v1` / `audio-hi-v1` / `audio-en-v1`)
 * into the Server Audio Bank so Day 2+ runs merge seamlessly without overwriting or wasting quota.
 */
export async function pullGitHubReleaseIntoServerBank(
  adminBearerToken: string,
  lang: 'mr' | 'hi' | 'en',
  speciesList?: GrassSpecies[]
): Promise<{ ok: boolean; found: boolean; imported: number; totalInBank: number; message: string; status?: ServerAudioBankStatus }> {
  if (!adminBearerToken) {
    return { ok: false, found: false, imported: 0, totalInBank: 0, message: 'Unlock Admin Panel first.' };
  }
  const resp = await fetch(`/api/admin/audio-bank/pull-github/${lang}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminBearerToken}` }
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return {
      ok: false,
      found: false,
      imported: 0,
      totalInBank: 0,
      message: data?.error || `GitHub pull failed (HTTP ${resp.status}).`
    };
  }
  if (data.status) {
    await fetchServerAudioBankStatus(adminBearerToken, speciesList);
  }
  const msg = !data.found
    ? `No ${lang.toUpperCase()} release published on GitHub yet (audio-${lang}-v1).`
    : data.imported > 0
    ? `Pulled ${data.imported} clip(s) from GitHub into Server Bank (${data.totalInBank} total ${lang.toUpperCase()} saved).`
    : `Already up to date with GitHub (${data.totalInBank} ${lang.toUpperCase()} clips saved).`;
  return {
    ok: true,
    found: Boolean(data.found),
    imported: Number(data.imported || 0),
    totalInBank: Number(data.totalInBank || 0),
    message: msg,
    status: data.status
  };
}

/**
 * Downloads ONE unified merged ZIP directly from the Server Publisher Audio Bank
 * (after syncing any unsynced browser Vault clips so nothing is missed — zero browser OOM!).
 */
export async function downloadMergedZipFromServerBank(
  adminBearerToken: string,
  lang: 'mr' | 'hi' | 'en' | 'all',
  onStatus?: (msg: string) => void
): Promise<{ ok: boolean; filename: string; clipCount: number; message: string }> {
  const slot: ExportedZipSlot =
    lang === 'mr' ? 'audio_mr' : lang === 'hi' ? 'audio_hi' : lang === 'en' ? 'audio_en' : 'audio_full';
  const filename = ZIP_SLOT_CONFIG[slot].filename;

  onStatus?.('Syncing browser clips to Server Audio Bank...');
  await syncBrowserVaultToServerBank(adminBearerToken, null, onStatus);

  onStatus?.(`Building 1 unified ${lang.toUpperCase()} ZIP on server...`);
  const resp = await fetch(`/api/admin/audio-bank/download/${lang}`, {
    headers: { Authorization: `Bearer ${adminBearerToken}` }
  });
  if (!resp.ok) {
    const errJson = await resp.json().catch(() => ({}));
    return {
      ok: false,
      filename,
      clipCount: 0,
      message: errJson?.error || `No saved ${lang.toUpperCase()} clips ready to download yet.`
    };
  }
  const clipCount = Number(resp.headers.get('X-Clip-Count') || 0);
  const blob = await resp.blob();
  await saveExportedZipToVault(slot, blob, clipCount || 1).catch(() => {});
  triggerBlobDownload(blob, filename);
  const mb = (blob.size / (1024 * 1024)).toFixed(1);
  return {
    ok: true,
    filename,
    clipCount,
    message: `Downloaded ${filename} (${clipCount} merged clips · ${mb} MB)!`
  };
}

/**
 * ONE-CLICK MERGE + PUBLISH directly from Server Audio Bank -> GitHub Releases!
 * 1. Syncs any local browser Vault clips up to the Server Audio Bank.
 * 2. Server automatically pulls & merges any clips already live on GitHub (audio-<lang>-v1).
 * 3. Server packs ONE unified ZIP and publishes straight to GitHub Releases without browser RAM limits!
 */
export async function publishMergedLanguageFromServerBank(
  adminBearerToken: string,
  lang: 'mr' | 'hi' | 'en',
  onStatus?: (msg: string) => void,
  options?: { githubPat?: string; expectedSpeciesCount?: number }
): Promise<{
  ok: boolean;
  totalClips: number;
  mergedFromGitHub: number;
  releaseTag: string;
  message: string;
  status?: ServerAudioBankStatus;
}> {
  const releaseTag = `audio-${lang}-v1`;
  onStatus?.('Step 1/2: Syncing browser Vault clips to Server Audio Bank...');
  await syncBrowserVaultToServerBank(adminBearerToken, null, onStatus);

  onStatus?.(`Step 2/2: Replacing full ${lang.toUpperCase()} pack on GitHub (${releaseTag})...`);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${adminBearerToken}`,
    'Content-Type': 'application/json'
  };
  const cleanPat = (options?.githubPat || '').trim();
  if (cleanPat.length >= 10) {
    headers['X-GitHub-Token'] = cleanPat;
  }
  const resp = await fetch(`/api/admin/audio-bank/publish/${lang}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      mergeExistingGitHub: true,
      expectedSpeciesCount: options?.expectedSpeciesCount
    })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return {
      ok: false,
      totalClips: 0,
      mergedFromGitHub: 0,
      releaseTag,
      message: data?.error || `Publish failed (HTTP ${resp.status}).`
    };
  }
  const mb = ((Number(data.sizeBytes) || 0) / (1024 * 1024)).toFixed(1);
  const ghNote = data.mergedFromGitHub > 0 ? ` (auto-merged ${data.mergedFromGitHub} from GitHub)` : '';
  return {
    ok: true,
    totalClips: Number(data.totalClips || 0),
    mergedFromGitHub: Number(data.mergedFromGitHub || 0),
    releaseTag: data.releaseTag || releaseTag,
    message: `Published full ${lang.toUpperCase()} pack (${data.fileName}) live to GitHub ${releaseTag} — ${data.totalClips} clips (${mb} MB)${ghNote}. Previous ${lang.toUpperCase()} pack replaced.`,
    status: data.status
  };
}

/**
 * Merges 1 or more partial audio `.zip` files picked from disk directly into BOTH the in-app
 * Kore Voice Vault AND the Server Publisher Audio Bank (deduplicated per species + language),
 * and automatically builds clean combined per-language ZIP(s) ready to publish to GitHub Releases.
 */
export async function mergePartialAudioZipsIntoVault(
  files: File[],
  options: {
    speciesList?: GrassSpecies[];
    adminBearerToken?: string | null;
    onStatus?: (msg: string) => void;
  }
): Promise<{
  ok: boolean;
  importedClips: number;
  builtPacks: Array<{ slot: ExportedZipSlot; filename: string; fileCount: number }>;
  message: string;
}> {
  if (!files.length) {
    return { ok: false, importedClips: 0, builtPacks: [], message: 'No ZIP files selected.' };
  }
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;
  const speciesById = buildSpeciesMapById(allTaxa);
  const exportedKeys = readExportedAudioKeys();
  const touchedLangs = new Set<Language>();
  let importedClips = 0;

  for (let fIdx = 0; fIdx < files.length; fIdx++) {
    const file = files[fIdx];
    options.onStatus?.(`Reading ZIP ${fIdx + 1}/${files.length}: ${file.name}...`);
    const buf = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buf);

    // Parse optional voice-manifest.json for exact speciesId + lang mapping
    const manifestByLeaf = new Map<string, { speciesId?: string; lang?: Language }>();
    const manifestEntry = Object.values(zip.files).find(
      (e) => !e.dir && /(^|\/)voice-manifest\.json$/i.test(e.name)
    );
    if (manifestEntry) {
      try {
        const parsed = JSON.parse(await manifestEntry.async('text'));
        const list = Array.isArray(parsed?.files) ? parsed.files : [];
        for (const item of list) {
          const leaf = String(item?.fileName || '').split('/').pop()?.toLowerCase();
          if (leaf) {
            manifestByLeaf.set(leaf, {
              speciesId: item.speciesId ? String(item.speciesId) : undefined,
              lang: item.lang === 'hi' || item.lang === 'en' || item.lang === 'mr' ? item.lang : undefined
            });
          }
        }
      } catch {}
    }

    const audioEntries = Object.values(zip.files).filter(
      (e) => !e.dir && !e.name.startsWith('__MACOSX/') && /\.(wav|pcm)$/i.test(e.name)
    );

    for (let i = 0; i < audioEntries.length; i++) {
      const entry = audioEntries[i];
      const leaf = (entry.name.split('/').pop() || entry.name).toLowerCase();
      const folder = entry.name.split('/').slice(-2, -1)[0]?.toLowerCase() || '';
      const stemRaw = leaf.replace(/\.[^.]+$/, '');
      const mHit = manifestByLeaf.get(leaf);

      let lang: Language = mHit?.lang || 'mr';
      let stem = stemRaw;
      if (!mHit?.lang) {
        if (/_en$/i.test(stem) || folder === 'en') {
          lang = 'en';
          stem = stem.replace(/_en$/i, '');
        } else if (/_hi$/i.test(stem) || folder === 'hi') {
          lang = 'hi';
          stem = stem.replace(/_hi$/i, '');
        } else if (/_mr$/i.test(stem) || folder === 'mr') {
          lang = 'mr';
          stem = stem.replace(/_mr$/i, '');
        }
      } else {
        stem = stem.replace(/_(mr|hi|en)$/i, '');
      }

      const candidateId = (mHit?.speciesId || stem).trim().toLowerCase();
      const matched =
        speciesById.get(candidateId) ||
        speciesById.get(candidateId.replace(/[^a-z0-9_-]/g, '_')) ||
        speciesById.get(candidateId.replace(/[^a-z0-9]+/g, '_'));
      const canonicalId = matched?.id || mHit?.speciesId || stem;

      const rawBytes = await entry.async('uint8array');
      if (rawBytes.byteLength < 200) continue;
      const extracted = wavOrPcmToRawPcm(rawBytes);
      await saveOfflineVoiceClip(canonicalId, lang, FAVOURITE_VOICE_PERSONA, extracted.pcm);

      // Also upload immediately to the Server Publisher Audio Bank so server stays in sync!
      if (options.adminBearerToken) {
        try {
          const wavBytes = pcm16ToWavBytes(extracted.pcm, extracted.sampleRate || 24000, 1, 16);
          await fetch('/api/admin/audio-bank/clip', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${options.adminBearerToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              speciesId: canonicalId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase(),
              lang,
              audioBase64: uint8ToBase64(wavBytes)
            })
          });
        } catch {}
      }

      exportedKeys.add(`${canonicalId}::${lang}`);
      touchedLangs.add(lang);
      importedClips += 1;
    }
  }

  saveExportedAudioKeys(exportedKeys);

  if (importedClips === 0) {
    return {
      ok: false,
      importedClips: 0,
      builtPacks: [],
      message: 'No valid Kore WAV/PCM clips were found in the selected ZIP file(s).'
    };
  }

  const builtPacks: Array<{ slot: ExportedZipSlot; filename: string; fileCount: number }> = [];
  for (const lang of Array.from(touchedLangs)) {
    const res = await buildCombinedAudioZipFromVault({
      speciesList: allTaxa,
      lang,
      downloadLocal: false,
      onStatus: options.onStatus
    });
    if (res.ok) {
      builtPacks.push({ slot: res.slot, filename: res.filename, fileCount: res.fileCount });
    }
  }

  const summary = builtPacks.map((p) => `${p.filename} (${p.fileCount} clips)`).join(', ');
  return {
    ok: true,
    importedClips,
    builtPacks,
    message: `Merged ${importedClips} clip(s) into Server Bank & Vault (${summary}) — ready to Download or Publish!`
  };
}

