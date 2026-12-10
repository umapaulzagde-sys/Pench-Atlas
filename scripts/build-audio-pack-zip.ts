/**
 * Automated Kore AI Voice Pack ZIP Builder (Node / GitHub Actions)
 *
 * Builds `grass-ai-audio-pack.zip` (or `grass-ai-audio-update.zip`) using the exact same
 * locked `Kore` botanical documentary voice & `buildDetailedSpeciesVoiceScript` scripts
 * as the app, writing 24kHz mono 16-bit WAV files + `voice-manifest.json`.
 *
 * Supports `--merge-existing <existing.zip>` (inside `dist-packs/`) so incremental runs
 * automatically keep previously generated clips and only synthesize missing species/languages!
 *
 * Output ZIP format is 100% compatible with `extractAudioZipBuffer` in `src/services/nativeStorage.ts`.
 */

import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { GoogleGenAI } from '@google/genai';
import { coreGrassSpecies } from '../src/data/grasses';
import { Language } from '../src/types';
import { buildDetailedSpeciesVoiceScript } from '../src/utils/speciesVoiceScript';
import { formatTextForNarration } from '../src/utils/narrationFormatter';
import { pcm16ToWavBytes } from '../src/utils/wavAudioHelper';

interface VoiceManifestEntry {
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

const OUT_DIR = path.resolve(process.cwd(), 'dist-packs');
const SAFE_ZIP_NAME_RE = /^[a-zA-Z0-9._-]+\.zip$/;
const FAVOURITE_VOICE = 'Kore' as const;
const TTS_CANDIDATE_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const;

const ORIGINAL_MADHUCA_STYLE_PROMPT = (lang: Language): string =>
  lang === 'mr'
    ? 'Clear, authoritative Indian botanical field guide speaking 100% pure, natural Marathi with crisp rural-friendly clarity and zero filler pauses'
    : lang === 'hi'
    ? 'Clear, authoritative Indian botanical field guide speaking 100% pure, natural Hindi with crisp rural-friendly clarity and zero filler pauses'
    : 'Clear, authoritative botanical field guide speaking concise, educational English directly at a steady pace';

function parseCliArgs(argv: string[]) {
  let outFile = 'grass-ai-audio-pack.zip';
  let langsRaw = 'mr';
  let limit = 0;
  let mergeExisting = '';
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      outFile = argv[++i].trim();
    } else if (arg === '--langs' && argv[i + 1]) {
      langsRaw = argv[++i].trim();
    } else if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
    } else if (arg === '--merge-existing' && argv[i + 1]) {
      mergeExisting = argv[++i].trim();
    } else if (arg === '--dry-run') {
      dryRun = true;
    }
  }

  if (!SAFE_ZIP_NAME_RE.test(outFile)) {
    throw new Error(`Invalid output filename "${outFile}". Only safe .zip filenames are permitted.`);
  }
  if (mergeExisting && !SAFE_ZIP_NAME_RE.test(mergeExisting)) {
    throw new Error(
      `Invalid --merge-existing filename "${mergeExisting}". Must be a safe .zip filename inside dist-packs/.`
    );
  }

  const parsedLangs = Array.from(
    new Set(
      langsRaw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter((s): s is Language => s === 'mr' || s === 'hi' || s === 'en')
    )
  );
  const languages: Language[] = parsedLangs.length > 0 ? parsedLangs : ['mr'];

  return { outFile, languages, limit, mergeExisting, dryRun };
}

function isWavBuffer(buf: Uint8Array): boolean {
  return (
    buf.byteLength > 44 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x41 &&
    buf[10] === 0x56 &&
    buf[11] === 0x45
  );
}

function isQuotaError(err: unknown): boolean {
  const e = err as { status?: number; code?: number; message?: string } | null;
  const status = e?.status ?? e?.code;
  const msg = String(e?.message || err || '').toLowerCase();
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

function isTransientError(err: unknown): boolean {
  const e = err as { status?: number; code?: number; message?: string } | null;
  const status = e?.status ?? e?.code;
  const msg = String(e?.message || err || '').toLowerCase();
  return (
    (typeof status === 'number' && status >= 500) ||
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('500') ||
    msg.includes('unavailable') ||
    msg.includes('timeout') ||
    msg.includes('econnreset')
  );
}

async function synthesizeKoreWav(
  ai: GoogleGenAI,
  cleanText: string,
  lang: Language,
  modelCooldownUntil: Map<string, number>
): Promise<{ wavBytes: Uint8Array | null; quotaExhaustedAll: boolean }> {
  const now = Date.now();
  const availableModels = TTS_CANDIDATE_MODELS.filter(
    (m) => (modelCooldownUntil.get(m) || 0) <= now
  );
  if (availableModels.length === 0) {
    return { wavBytes: null, quotaExhaustedAll: true };
  }

  const stylePrompt = ORIGINAL_MADHUCA_STYLE_PROMPT(lang);

  for (const modelName of availableModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: cleanText.slice(0, 2600),
                  speechMetadata: {
                    style: stylePrompt
                  }
                } as any
              ]
            }
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: FAVOURITE_VOICE }
              }
            }
          }
        });

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio && base64Audio.length > 100) {
          const rawBuf = new Uint8Array(Buffer.from(base64Audio, 'base64'));
          // Unary Gemini 3.8 TTS returns a complete WAV file (24kHz mono 16-bit);
          // guard by checking RIFF/WAVE header and wrapping only if raw PCM was returned.
          const wavBytes = isWavBuffer(rawBuf) ? rawBuf : pcm16ToWavBytes(rawBuf, 24000);
          return { wavBytes, quotaExhaustedAll: false };
        }
        break;
      } catch (err) {
        if (isQuotaError(err)) {
          // Cool down this model for 60s and immediately try the next candidate TTS model
          modelCooldownUntil.set(modelName, Date.now() + 60_000);
          console.warn(`[VoicePack] Quota hit on ${modelName}; cooling down and switching model.`);
          break;
        }
        if (isTransientError(err) && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        console.warn(
          `[VoicePack] TTS error on ${modelName}:`,
          (err as Error)?.message || String(err)
        );
        break;
      }
    }
  }

  const stillAvailable = TTS_CANDIDATE_MODELS.some(
    (m) => (modelCooldownUntil.get(m) || 0) <= Date.now()
  );
  return { wavBytes: null, quotaExhaustedAll: !stillAvailable };
}

async function main() {
  const { outFile, languages, limit, mergeExisting, dryRun } = parseCliArgs(process.argv.slice(2));

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outputPath = path.resolve(OUT_DIR, outFile);
  if (!outputPath.startsWith(OUT_DIR + path.sep)) {
    throw new Error('Refusing to write outside dist-packs directory.');
  }

  const zip = new JSZip();
  const manifestByKey = new Map<string, VoiceManifestEntry>();
  const existingKeys = new Set<string>();

  // 1. Optional incremental merge: preserve every WAV clip already present in the existing Release ZIP
  if (mergeExisting) {
    const mergePath = path.resolve(OUT_DIR, mergeExisting);
    if (!mergePath.startsWith(OUT_DIR + path.sep)) {
      throw new Error('Refusing to read outside dist-packs directory.');
    }
    if (fs.existsSync(mergePath)) {
      console.log(`[VoicePack] Loading existing release ZIP for incremental merge: ${mergeExisting}`);
      const existingBuf = fs.readFileSync(mergePath);
      const existingZip = await JSZip.loadAsync(existingBuf);

      const oldManifestEntry = existingZip.file('voice-manifest.json');
      const oldManifestByFile = new Map<string, VoiceManifestEntry>();
      if (oldManifestEntry) {
        try {
          const parsed = JSON.parse(await oldManifestEntry.async('text'));
          const files = Array.isArray(parsed?.files) ? parsed.files : [];
          for (const item of files) {
            if (item?.fileName && item?.speciesId) {
              oldManifestByFile.set(String(item.fileName).toLowerCase(), item as VoiceManifestEntry);
            }
          }
        } catch {}
      }

      for (const entry of Object.values(existingZip.files)) {
        if (entry.dir || !/\.wav$/i.test(entry.name)) continue;
        const leaf = entry.name.split('/').pop() || entry.name;
        const bytes = await entry.async('uint8array');
        if (bytes.byteLength < 200) continue;

        zip.file(leaf, bytes);
        const mf = oldManifestByFile.get(leaf.toLowerCase());
        if (mf) {
          const key = `${mf.speciesId.toLowerCase()}::${mf.lang}`;
          existingKeys.add(key);
          manifestByKey.set(key, mf);
        } else {
          const stem = leaf.replace(/\.wav$/i, '').toLowerCase();
          const lang: Language = stem.endsWith('_en') ? 'en' : stem.endsWith('_hi') ? 'hi' : 'mr';
          const spId = stem.replace(/_(mr|hi|en)$/i, '');
          const key = `${spId}::${lang}`;
          existingKeys.add(key);
        }
      }
      console.log(`[VoicePack] Preserved ${existingKeys.size} existing Kore WAV clip(s).`);
    }
  }

  // 2. Build queue of missing (species, lang) clips
  const allJobs: Array<{ sp: (typeof coreGrassSpecies)[number]; lang: Language; key: string }> = [];
  for (const sp of coreGrassSpecies) {
    for (const lang of languages) {
      const key = `${sp.id.toLowerCase()}::${lang}`;
      if (existingKeys.has(key)) continue;
      allJobs.push({ sp, lang, key });
    }
  }

  const targetJobs = limit > 0 ? allJobs.slice(0, limit) : allJobs;
  console.log(
    `[VoicePack] Target: ${targetJobs.length} new Kore clip(s) to generate ` +
      `(langs=${languages.join(',')}, alreadyCached=${existingKeys.size}, totalPending=${allJobs.length}).`
  );

  if (dryRun) {
    console.log(
      `[VoicePack] Dry-run OK. Would synthesize ${targetJobs.length} clip(s) and write ${outputPath}.`
    );
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey && targetJobs.length > 0) {
    throw new Error(
      'GEMINI_API_KEY secret is required to synthesize Kore voice clips. Add GEMINI_API_KEY in GitHub Repo Settings → Secrets and variables → Actions.'
    );
  }

  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      })
    : null;

  const modelCooldownUntil = new Map<string, number>();
  let generatedNow = 0;
  let skippedNow = 0;
  let consecutiveQuotaStops = 0;

  for (let i = 0; i < targetJobs.length; i++) {
    if (!ai) break;
    const { sp, lang, key } = targetJobs[i];
    const safeId = sp.id.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const fileName = lang === 'mr' ? `${safeId}.wav` : `${safeId}_${lang}.wav`;
    const script = buildDetailedSpeciesVoiceScript(sp, lang);
    const cleanText = formatTextForNarration(script.fullScript || '', lang, {
      applyOfflinePhonetics: false,
      stripGreeting: true
    }).trim();
    if (!cleanText) {
      skippedNow += 1;
      continue;
    }

    const res = await synthesizeKoreWav(ai, cleanText, lang, modelCooldownUntil);
    if (res.wavBytes && res.wavBytes.byteLength > 200) {
      zip.file(fileName, res.wavBytes);
      manifestByKey.set(key, {
        speciesId: sp.id,
        scientificName: sp.scientificName,
        marathiName: sp.marathiName,
        englishName: sp.englishName,
        lang,
        fileName,
        voicePersona: FAVOURITE_VOICE,
        sampleRate: 24000,
        bytes: res.wavBytes.byteLength
      });
      generatedNow += 1;
      consecutiveQuotaStops = 0;
    } else if (res.quotaExhaustedAll) {
      consecutiveQuotaStops += 1;
      if (consecutiveQuotaStops >= 2) {
        console.warn(
          `[VoicePack] API quota exhausted after generating ${generatedNow} new clip(s). Packing all completed clips safely so you can resume on the next run.`
        );
        break;
      }
      console.warn('[VoicePack] All TTS models cooling down — waiting 62s before resuming...');
      await new Promise((r) => setTimeout(r, 62_000));
      i -= 1; // retry this species once after cooldown
      continue;
    } else {
      skippedNow += 1;
    }

    if ((i + 1) % 10 === 0 || i + 1 === targetJobs.length) {
      console.log(
        `[VoicePack] Progress: ${i + 1}/${targetJobs.length} (+${generatedNow} generated, ${skippedNow} skipped, ${manifestByKey.size} total in ZIP)`
      );
    }

    // Gentle pacing to respect Gemini TTS RPM limits cleanly
    await new Promise((r) => setTimeout(r, 900));
  }

  const manifestEntries = Array.from(manifestByKey.values()).sort((a, b) =>
    a.fileName.localeCompare(b.fileName)
  );

  if (manifestEntries.length === 0) {
    throw new Error('No Kore voice clips were generated or merged. Aborting ZIP creation.');
  }

  const isPartial = outFile.includes('update');
  const manifest = {
    generatedAt: new Date().toISOString(),
    mode: isPartial ? 'partial' : 'full',
    isPartialUpdate: isPartial,
    scope: limit > 0 ? `batch_${limit}` : 'all',
    languages,
    voicePersona: FAVOURITE_VOICE,
    format: 'audio/wav',
    sampleRate: 24000,
    channels: 1,
    bitsPerSample: 16,
    totalFiles: manifestEntries.length,
    files: manifestEntries
  };

  zip.file('voice-manifest.json', JSON.stringify(manifest, null, 2));

  console.log(`[VoicePack] Packing ${manifestEntries.length} Kore WAV clip(s) into ${outputPath}...`);
  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'STORE'
  });

  fs.writeFileSync(outputPath, zipBuffer);
  const mb = (zipBuffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(
    `[VoicePack] Done! Wrote ${outFile} (${mb} MB, ${manifestEntries.length} total clips, +${generatedNow} new, ${skippedNow} skipped).`
  );
}

main().catch((err) => {
  console.error('[VoicePack] Fatal error:', err?.message || err);
  process.exit(1);
});
