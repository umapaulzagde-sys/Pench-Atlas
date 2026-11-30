/**
 * Admin Batch AI Voice ZIP Exporter (Web / AI Studio Preview ONLY)
 *
 * Strictly uses the user's favourite Kore AI voice persona (Madhuca documentary style)
 * via the local AI Studio preview server (/api/encyclopedia/speak-stream) or existing
 * IndexedDB vault clips, wraps raw 24kHz 16-bit mono PCM with a 44-byte WAV RIFF header,
 * and packs all species Marathi + English `.wav` files + `voice-manifest.json` into
 * `grass-ai-audio-pack.zip` for GitHub Releases hosting.
 *
 * NEVER runs inside the standalone Android APK.
 */

import JSZip from 'jszip';
import { coreGrassSpecies } from '../data/grasses';
import { GrassSpecies, Language } from '../types';
import { buildDetailedSpeciesVoiceScript } from '../utils/speciesVoiceScript';
import { pcm16ToWavBytes, wavOrPcmToRawPcm } from '../utils/wavAudioHelper';
import { getOfflineVoiceClip, saveOfflineVoiceClip } from './offlineVoiceVault';
import { isAdminWebPreviewMode } from '../config/offlineMediaConfig';

export interface AdminAudioExportProgress {
  status: 'idle' | 'running' | 'paused' | 'packing' | 'done' | 'cancelled' | 'error';
  completed: number;
  succeeded: number;
  skipped: number;
  total: number;
  currentSpeciesName: string;
  currentLang: Language;
  percent: number;
  message: string;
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

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Starts batch generation of Marathi + English AI Voice WAV clips (strictly Kore favourite voice)
 * across all species datasets with Pause/Resume/Cancel and single-ZIP download.
 */
export function startAdminAudioZipExport(options: {
  speciesList?: GrassSpecies[];
  languages?: Array<'mr' | 'en'>;
  onProgress: (progress: AdminAudioExportProgress) => void;
}): AdminAudioExportController {
  const languages: Array<'mr' | 'en'> = options.languages?.length ? options.languages : ['mr', 'en'];
  const allTaxa = options.speciesList?.length ? options.speciesList : coreGrassSpecies;

  let paused = false;
  let cancelled = false;
  let resumeResolver: (() => void) | null = null;

  const zip = new JSZip();
  const manifestEntries: VoiceManifestEntry[] = [];
  const totalJobs = allTaxa.length * languages.length;

  const waitIfPaused = async () => {
    while (paused && !cancelled) {
      await new Promise<void>((resolve) => {
        resumeResolver = resolve;
      });
    }
  };

  const buildAndDownloadZip = async (): Promise<boolean> => {
    if (manifestEntries.length === 0) return false;
    const manifest = {
      generatedAt: new Date().toISOString(),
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
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });
    triggerBlobDownload(zipBlob, 'grass-ai-audio-pack.zip');
    return true;
  };

  const run = async () => {
    if (!isAdminWebPreviewMode()) {
      options.onProgress({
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

    let completed = 0;
    let succeeded = 0;
    let skipped = 0;

    for (const sp of allTaxa) {
      for (const lang of languages) {
        if (cancelled) break;
        await waitIfPaused();
        if (cancelled) break;

        const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
        const fileName = lang === 'mr' ? `${safeId}.wav` : `${safeId}_${lang}.wav`;

        options.onProgress({
          status: paused ? 'paused' : 'running',
          completed,
          succeeded,
          skipped,
          total: totalJobs,
          currentSpeciesName: lang === 'mr' ? sp.marathiName : sp.englishName,
          currentLang: lang,
          percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
          message: `Generating ${completed + 1} / ${totalJobs} — ${sp.marathiName} (${lang.toUpperCase()}, Kore)`
        });

        try {
          // 1. Reuse existing Kore clip from local IndexedDB vault if already generated
          let rawPcm: Uint8Array | null = await getOfflineVoiceClip(
            sp.id,
            lang,
            FAVOURITE_VOICE_PERSONA
          );

          // 2. Otherwise synthesize via AI Studio preview server strictly using Kore voice
          if (!rawPcm || rawPcm.byteLength < 200) {
            const script = buildDetailedSpeciesVoiceScript(sp, lang);
            const cleanScript = (script.fullScript || '').trim();
            if (cleanScript) {
              const resp = await fetch('/api/encyclopedia/speak-stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: cleanScript,
                  lang,
                  voiceName: FAVOURITE_VOICE_PERSONA,
                  cacheId: sp.id
                })
              });

              if (
                resp.ok &&
                resp.status !== 204 &&
                resp.headers.get('X-Voice-Fallback') !== 'device'
              ) {
                const buf = await resp.arrayBuffer();
                if (buf.byteLength > 200) {
                  const bytes = new Uint8Array(buf);
                  const extracted = wavOrPcmToRawPcm(bytes);
                  rawPcm = extracted.pcm;
                  await saveOfflineVoiceClip(sp.id, lang, FAVOURITE_VOICE_PERSONA, rawPcm).catch(
                    () => {}
                  );
                }
              }
            }
          }

          if (rawPcm && rawPcm.byteLength > 200) {
            const wavBytes = pcm16ToWavBytes(rawPcm, 24000, 1, 16);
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
            succeeded += 1;
          } else {
            skipped += 1;
          }
        } catch {
          skipped += 1;
        }

        completed += 1;
        // Polite 150ms pacing between requests so server/quota stays healthy
        await new Promise((r) => setTimeout(r, 150));
      }
      if (cancelled) break;
    }

    if (cancelled) {
      options.onProgress({
        status: 'cancelled',
        completed,
        succeeded,
        skipped,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: 'mr',
        percent: Math.round((completed / Math.max(1, totalJobs)) * 100),
        message: `Cancelled at ${completed} / ${totalJobs} (${succeeded} Kore WAV clips ready).`
      });
      return;
    }

    options.onProgress({
      status: 'packing',
      completed,
      succeeded,
      skipped,
      total: totalJobs,
      currentSpeciesName: '',
      currentLang: 'mr',
      percent: 98,
      message: `Packing ${succeeded} Kore WAV files + voice-manifest.json into grass-ai-audio-pack.zip...`
    });

    const downloaded = await buildAndDownloadZip();
    options.onProgress({
      status: downloaded ? 'done' : 'error',
      completed,
      succeeded,
      skipped,
      total: totalJobs,
      currentSpeciesName: '',
      currentLang: 'mr',
      percent: 100,
      message: downloaded
        ? `Downloaded grass-ai-audio-pack.zip (${succeeded} Kore WAV files, ${skipped} skipped).`
        : 'No AI audio clips were generated (check AI Studio preview server TTS quota).'
    });
  };

  void run();

  return {
    pause: () => {
      paused = true;
      options.onProgress({
        status: 'paused',
        completed: manifestEntries.length,
        succeeded: manifestEntries.length,
        skipped: 0,
        total: totalJobs,
        currentSpeciesName: '',
        currentLang: 'mr',
        percent: Math.round((manifestEntries.length / Math.max(1, totalJobs)) * 100),
        message: `Paused (${manifestEntries.length} Kore WAV clips buffered — resume or download partial ZIP).`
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
}
