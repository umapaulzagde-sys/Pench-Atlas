/**
 * Cloud Community Kore Audio Sync Service
 *
 * Solves cross-user audio delivery for newly added species:
 *  - When Admin or a Web Preview user adds a new species (or plays it / clicks
 *    "Sync New Species Audio to Cloud"), the favourite `Kore` AI voice clip is
 *    encoded as compact 4-bit IMA-ADPCM (~6–8 KB/sec) and published to Firestore
 *    `community_species_audio/{safeSpeciesId}_{lang}`.
 *  - When ANY other user (including standalone Android APK users with zero Gemini
 *    API keys!) opens that newly added species, the app fetches the compact Kore clip
 *    from Firestore, decodes it back to WAV, saves it permanently to:
 *      - Native Android: `GrassFieldNotebook/ai_audio/<species_id>.wav`
 *      - Web/PWA: IndexedDB Offline Voice Vault (`Kore`)
 *    and plays the exact favourite Kore voice immediately — and 100% offline thereafter!
 */

import { collection, doc, getDoc, getDocs, limit, query, setDoc } from 'firebase/firestore';
import { auth, db, isFirestoreOfflineMode, waitForFirestoreReady } from './firebase';
import { GrassSpecies, Language } from '../types';
import {
  decodeImaAdpcmBase64ToPcm16,
  encodePcm16ToImaAdpcm
} from '../utils/imaAdpcmCodec';
import { pcm16ToWavBytes, wavOrPcmToRawPcm } from '../utils/wavAudioHelper';
import { getOfflineVoiceClip, saveOfflineVoiceClip } from './offlineVoiceVault';
import { saveNativeAudioWavForSpecies } from './nativeStorage';
import { buildDetailedSpeciesVoiceScript } from '../utils/speciesVoiceScript';
import { isAdminWebPreviewMode } from '../config/offlineMediaConfig';

export interface CommunitySpeciesAudioDoc {
  id: string;
  speciesId: string;
  lang: 'mr' | 'hi' | 'en';
  voicePersona: 'Kore';
  codec: 'ima_adpcm_4bit';
  sampleRate: 12000 | 16000 | 24000;
  durationSec: number;
  audioBase64: string;
  uploadedByUid: string;
  createdAt: string;
}

const COMMUNITY_AUDIO_COLLECTION = 'community_species_audio';
const cloudMissCache = new Map<string, number>(); // docId -> timestamp of miss (cooldown 5 min)
const MISS_TTL_MS = 5 * 60 * 1000;

export function buildCommunityAudioDocId(speciesId: string, lang: Language): string {
  const safeSpecies = speciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase().slice(0, 110);
  const safeLang = lang === 'en' || lang === 'hi' ? lang : 'mr';
  return `${safeSpecies}_${safeLang}`;
}

export function isDynamicOrCommunitySpeciesId(speciesId: string): boolean {
  const lower = String(speciesId || '').toLowerCase();
  return (
    lower.startsWith('community_') ||
    lower.startsWith('sp_') ||
    lower.startsWith('custom_') ||
    lower.startsWith('user_')
  );
}

/**
 * Publishes a Kore AI voice clip for a species to Firestore `community_species_audio`
 * so ALL other Web & standalone Android APK users automatically receive the Kore voice.
 */
export async function publishCommunitySpeciesAudio(
  speciesId: string,
  lang: Language,
  pcmOrWavBytes: Uint8Array,
  explicitSampleRate?: number
): Promise<boolean> {
  if (!speciesId || pcmOrWavBytes.byteLength < 400) return false;
  if (isFirestoreOfflineMode()) return false;

  try {
    await waitForFirestoreReady();
    const { pcm, sampleRate: detectedRate } = wavOrPcmToRawPcm(pcmOrWavBytes);
    const srcRate = explicitSampleRate || detectedRate || 24000;
    const encoded = encodePcm16ToImaAdpcm(pcm, srcRate, 640000);
    if (!encoded || !encoded.audioBase64 || encoded.audioBase64.length > 680000) {
      return false;
    }

    const safeLang: 'mr' | 'hi' | 'en' = lang === 'en' || lang === 'hi' ? lang : 'mr';
    const safeSpeciesId = speciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase().slice(0, 110);
    const docId = buildCommunityAudioDocId(safeSpeciesId, safeLang);
    const uploadedByUid = auth.currentUser?.uid || 'community_guest';

    const payload: CommunitySpeciesAudioDoc = {
      id: docId,
      speciesId: safeSpeciesId,
      lang: safeLang,
      voicePersona: 'Kore',
      codec: 'ima_adpcm_4bit',
      sampleRate: encoded.sampleRate,
      durationSec: encoded.durationSec,
      audioBase64: encoded.audioBase64,
      uploadedByUid,
      createdAt: new Date().toISOString()
    };

    await setDoc(doc(db, COMMUNITY_AUDIO_COLLECTION, docId), payload);
    cloudMissCache.delete(docId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Fetches a shared Kore AI voice clip for a species from Firestore `community_species_audio`
 * (works on BOTH Web and standalone Android APK without any Gemini API keys!).
 * Automatically persists the decoded WAV into IndexedDB & Native APK `ai_audio/` for permanent offline use.
 */
export async function fetchCommunitySpeciesAudio(
  speciesId: string,
  lang: Language
): Promise<Uint8Array | null> {
  if (!speciesId || isFirestoreOfflineMode()) return null;

  const docId = buildCommunityAudioDocId(speciesId, lang);
  const missAt = cloudMissCache.get(docId);
  if (missAt && Date.now() - missAt < MISS_TTL_MS) {
    return null;
  }

  try {
    await waitForFirestoreReady();
    const snap = await Promise.race([
      getDoc(doc(db, COMMUNITY_AUDIO_COLLECTION, docId)),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500))
    ]);

    if (!snap) {
      // Timeout — do not poison miss cache so user can retry immediately
      return null;
    }
    if (!snap.exists()) {
      cloudMissCache.set(docId, Date.now());
      return null;
    }

    const data = snap.data() as Partial<CommunitySpeciesAudioDoc>;
    if (
      !data ||
      data.codec !== 'ima_adpcm_4bit' ||
      typeof data.audioBase64 !== 'string' ||
      data.audioBase64.length < 32
    ) {
      cloudMissCache.set(docId, Date.now());
      return null;
    }

    const pcm = decodeImaAdpcmBase64ToPcm16(data.audioBase64);
    if (!pcm || pcm.byteLength < 200) {
      return null;
    }

    const sampleRate =
      data.sampleRate === 12000 || data.sampleRate === 16000 || data.sampleRate === 24000
        ? data.sampleRate
        : 16000;

    // Wrap into a standard WAV container carrying the exact sampleRate (16kHz/12kHz)
    // so `wavOrPcmToRawPcm` plays at the exact natural Kore voice pitch and speed!
    const wavBytes = pcm16ToWavBytes(pcm, sampleRate);

    // Cache permanently offline on both Web (IndexedDB) and Native Android APK (`ai_audio/`)
    void saveOfflineVoiceClip(speciesId, lang, 'Kore', wavBytes).catch(() => {});
    void saveNativeAudioWavForSpecies(speciesId, lang, wavBytes, sampleRate).catch(() => {});

    return wavBytes;
  } catch {
    return null;
  }
}

export interface DecodedCommunityAudioEntry {
  speciesId: string;
  lang: Language;
  wavBytes: Uint8Array;
  sampleRate: number;
}

/**
 * Pulls available shared Kore voice clips from Firestore `community_species_audio`
 * so both Standalone Android APK and Web users can install cloud Kore clips directly
 * if the GitHub Release Audio ZIP is not yet published.
 */
export async function fetchAllCommunitySpeciesAudioEntries(
  maxDocs: number = 300
): Promise<DecodedCommunityAudioEntry[]> {
  if (isFirestoreOfflineMode()) return [];

  try {
    await waitForFirestoreReady();
    const q = query(
      collection(db, COMMUNITY_AUDIO_COLLECTION),
      limit(Math.max(1, Math.min(maxDocs, 400)))
    );
    const snap = await Promise.race([
      getDocs(q),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 9000))
    ]);

    if (!snap || snap.empty) return [];

    const results: DecodedCommunityAudioEntry[] = [];
    for (const docSnap of snap.docs) {
      const data = docSnap.data() as Partial<CommunitySpeciesAudioDoc>;
      if (
        !data ||
        typeof data.speciesId !== 'string' ||
        !data.speciesId.trim() ||
        (data.lang !== 'mr' && data.lang !== 'hi' && data.lang !== 'en') ||
        data.codec !== 'ima_adpcm_4bit' ||
        typeof data.audioBase64 !== 'string' ||
        data.audioBase64.length < 32
      ) {
        continue;
      }

      try {
        const pcm = decodeImaAdpcmBase64ToPcm16(data.audioBase64);
        if (!pcm || pcm.byteLength < 200) continue;
        const sampleRate =
          data.sampleRate === 12000 || data.sampleRate === 16000 || data.sampleRate === 24000
            ? data.sampleRate
            : 16000;
        const wavBytes = pcm16ToWavBytes(pcm, sampleRate);
        results.push({
          speciesId: data.speciesId.trim(),
          lang: data.lang,
          wavBytes,
          sampleRate
        });
      } catch {
        // Skip malformed audio entry cleanly
      }
    }

    return results;
  } catch {
    return [];
  }
}

/**
 * Generates (in Web Preview mode) and publishes Kore AI voice clips to Firestore
 * for a single newly added species (non-blocking helper called after adding a new species).
 */
export async function generateAndPublishSpeciesKoreAudio(
  sp: GrassSpecies,
  languages: Language[] = ['mr', 'hi', 'en'],
  adminBearerToken?: string | null
): Promise<{ published: number; failed: number }> {
  if (!isAdminWebPreviewMode()) {
    return { published: 0, failed: 0 };
  }

  let published = 0;
  let failed = 0;

  for (const lang of languages) {
    try {
      let pcmOrWav = await getOfflineVoiceClip(sp.id, lang, 'Kore');
      if (!pcmOrWav || pcmOrWav.byteLength < 200) {
        if (!adminBearerToken) {
          failed += 1;
          continue;
        }
        const script = buildDetailedSpeciesVoiceScript(sp, lang);
        const cleanScript = (script.fullScript || '').trim();
        if (!cleanScript) {
          failed += 1;
          continue;
        }
        const resp = await fetch('/api/encyclopedia/speak-stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminBearerToken}`
          },
          body: JSON.stringify({
            text: cleanScript,
            lang,
            voiceName: 'Kore',
            cacheId: sp.id
          }),
          signal: AbortSignal.timeout(30_000)
        });
        if (!resp.ok || resp.status === 204) {
          failed += 1;
          continue;
        }
        const buf = await resp.arrayBuffer();
        if (buf.byteLength < 200) {
          failed += 1;
          continue;
        }
        pcmOrWav = new Uint8Array(buf);
        await saveOfflineVoiceClip(sp.id, lang, 'Kore', pcmOrWav).catch(() => {});
      }

      const ok = await publishCommunitySpeciesAudio(sp.id, lang, pcmOrWav);
      if (ok) published += 1;
      else failed += 1;
    } catch {
      failed += 1;
    }
  }

  return { published, failed };
}

/**
 * Batch-syncs Kore AI voice clips for all community / newly added species to Firestore
 * so every APK and Web user immediately gets their Kore voice without waiting for a ZIP release.
 */
export async function syncCommunitySpeciesAudioBatch(
  speciesList: GrassSpecies[],
  languages: Language[] = ['mr', 'hi', 'en'],
  onProgress?: (info: { completed: number; total: number; published: number; currentName: string }) => void,
  adminBearerToken?: string | null
): Promise<{ published: number; skipped: number; total: number }> {
  const communityOnly = speciesList.filter(
    (sp) =>
      Boolean(sp.addedByUserId || sp.createdAt || sp.isDynamicallyLoaded) ||
      isDynamicOrCommunitySpeciesId(sp.id)
  );

  const jobs: Array<{ sp: GrassSpecies; lang: Language }> = [];
  for (const sp of communityOnly) {
    for (const lang of languages) {
      jobs.push({ sp, lang });
    }
  }

  const total = jobs.length;
  let completed = 0;
  let published = 0;
  let skipped = 0;

  for (const job of jobs) {
    onProgress?.({
      completed,
      total,
      published,
      currentName: `${job.sp.marathiName || job.sp.scientificName} (${job.lang.toUpperCase()})`
    });

    // Skip if already present in Firestore
    const docId = buildCommunityAudioDocId(job.sp.id, job.lang);
    let alreadyExists = false;
    try {
      await waitForFirestoreReady();
      const snap = await getDoc(doc(db, COMMUNITY_AUDIO_COLLECTION, docId));
      alreadyExists = snap.exists();
    } catch {}

    if (alreadyExists) {
      skipped += 1;
    } else {
      const res = await generateAndPublishSpeciesKoreAudio(job.sp, [job.lang], adminBearerToken);
      if (res.published > 0) published += 1;
      else skipped += 1;
      await new Promise((r) => setTimeout(r, 350));
    }

    completed += 1;
  }

  onProgress?.({ completed, total, published, currentName: '' });
  return { published, skipped, total };
}
