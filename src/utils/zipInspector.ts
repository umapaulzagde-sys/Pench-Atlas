/**
 * Lightweight ZIP Central Directory Inspector & Full-Language Audio Pack Validator
 *
 * Inspects a `.zip` File or Blob by reading ONLY its End-of-Central-Directory (EOCD)
 * and Central Directory headers (via `Blob.slice()`), using < 2 MB RAM even on 250 MB+
 * audio archives on budget Android phones!
 *
 * Enforces the Publisher Full-Pack Rule:
 *  - NO partial audio pack publishing is allowed.
 *  - Only a complete FULL audio pack for one specific language (`mr`, `hi`, or `en`)
 *    passes validation.
 */

import JSZip from 'jszip';
import { Language } from '../types';

export interface InspectedAudioZipSummary {
  validZip: boolean;
  fileCount: number;
  audioClipCount: number;
  detectedLang: Language | null;
  langCounts: Record<Language, number>;
  isMarkedPartial: boolean;
  manifestMode: string | null;
  manifestLang: Language | null;
  error?: string;
}

export interface FullPackValidationResult {
  ok: boolean;
  reason?: string;
  summary: InspectedAudioZipSummary;
  minRequiredClips: number;
}

const AUDIO_EXT_RE = /\.(m4a|mp3|wav|ogg|aac)$/i;
const EOCD_SIG = 0x06054b50;
const CD_SIG = 0x02014b50;

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

/**
 * Computes minimum clip count required to qualify as a FULL language audio pack.
 * Requires >= 95% of the catalog (allows minor 1–2 TTS glitches while strictly blocking partial batches).
 */
export function getMinFullPackClipCount(totalSpeciesCount: number): number {
  const catalogSize = Math.max(1, Math.floor(totalSpeciesCount));
  if (catalogSize <= 10) return catalogSize;
  return Math.max(1, Math.floor(catalogSize * 0.95));
}

function inferLangFromClipPath(entryName: string): Language {
  const lower = entryName.toLowerCase();
  const base = lower.split('/').pop() || lower;
  const stem = base.replace(AUDIO_EXT_RE, '');
  if (stem.endsWith('_hi') || stem.includes('-hi_') || lower.includes('/hi/')) return 'hi';
  if (stem.endsWith('_en') || stem.includes('-en_') || lower.includes('/en/')) return 'en';
  if (stem.endsWith('_mr') || stem.includes('-mr_') || lower.includes('/mr/')) return 'mr';
  // Pench Atlas default Marathi clips use `<species_id>.m4a` / `.mp3` / `.wav` without suffix
  return 'mr';
}

function inferLangFromFilename(fileName?: string): Language | null {
  const lower = (fileName || '').toLowerCase();
  if (/(?:^|[-_])hi(?:[-_.]|$)|hindi/.test(lower)) return 'hi';
  if (/(?:^|[-_])en(?:[-_.]|$)|english/.test(lower)) return 'en';
  if (/(?:^|[-_])mr(?:[-_.]|$)|marathi/.test(lower)) return 'mr';
  return null;
}

function normalizeManifestLang(raw: unknown): Language | null {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'mr' || v === 'hi' || v === 'en') return v;
  return null;
}

/**
 * Reads all entry names from a ZIP Blob using ONLY its tail + Central Directory (zero audio decompression).
 */
async function readZipEntryNamesZeroDecompress(
  blob: Blob
): Promise<{ ok: boolean; entries: string[]; manifestEntry?: { offset: number; compressedSize: number; method: number } }> {
  if (!blob || blob.size < 22) {
    return { ok: false, entries: [] };
  }

  // Verify local ZIP header magic (PK\x03\x04 or empty PK\x05\x06)
  const headBuf = await blob.slice(0, 4).arrayBuffer();
  const headBytes = new Uint8Array(headBuf);
  if (headBytes[0] !== 0x50 || headBytes[1] !== 0x4b) {
    return { ok: false, entries: [] };
  }

  // Read up to last 66 KB to find End of Central Directory (EOCD)
  const tailSize = Math.min(blob.size, 65536 + 22);
  const tailOffset = blob.size - tailSize;
  const tailBuf = await blob.slice(tailOffset, blob.size).arrayBuffer();
  const tailView = new DataView(tailBuf);

  let eocdPos = -1;
  for (let i = tailBuf.byteLength - 22; i >= 0; i--) {
    if (readUint32LE(tailView, i) === EOCD_SIG) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) {
    return { ok: false, entries: [] };
  }

  const cdSize = readUint32LE(tailView, eocdPos + 12);
  const cdOffset = readUint32LE(tailView, eocdPos + 16);

  // Guard against zip64 or malformed offsets (> 4 GB or out of bounds)
  if (
    cdOffset === 0xffffffff ||
    cdSize === 0xffffffff ||
    cdOffset + cdSize > blob.size ||
    cdSize > 32 * 1024 * 1024
  ) {
    return { ok: false, entries: [] };
  }

  const cdBuf = await blob.slice(cdOffset, cdOffset + cdSize).arrayBuffer();
  const cdView = new DataView(cdBuf);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const entries: string[] = [];
  let manifestEntry: { offset: number; compressedSize: number; method: number } | undefined;

  let ptr = 0;
  while (ptr + 46 <= cdBuf.byteLength) {
    if (readUint32LE(cdView, ptr) !== CD_SIG) break;
    const method = readUint16LE(cdView, ptr + 10);
    const compressedSize = readUint32LE(cdView, ptr + 20);
    const nameLen = readUint16LE(cdView, ptr + 28);
    const extraLen = readUint16LE(cdView, ptr + 30);
    const commentLen = readUint16LE(cdView, ptr + 32);
    const localHeaderOffset = readUint32LE(cdView, ptr + 42);

    const nameStart = ptr + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > cdBuf.byteLength) break;

    const entryName = decoder.decode(new Uint8Array(cdBuf, nameStart, nameLen));
    entries.push(entryName);

    const lower = entryName.toLowerCase();
    if (
      (lower === 'voice-manifest.json' || lower.endsWith('/voice-manifest.json')) &&
      compressedSize > 0 &&
      compressedSize < 2 * 1024 * 1024
    ) {
      manifestEntry = { offset: localHeaderOffset, compressedSize, method };
    }

    ptr = nameEnd + extraLen + commentLen;
  }

  return { ok: entries.length > 0, entries, manifestEntry };
}

/**
 * Extracts `voice-manifest.json` text safely from a ZIP Blob without loading the whole archive.
 */
async function tryReadManifestJson(
  blob: Blob,
  manifestEntry?: { offset: number; compressedSize: number; method: number }
): Promise<Record<string, any> | null> {
  if (!manifestEntry) return null;
  try {
    // Local file header is 30 bytes + filenameLen + extraLen
    const lfhBuf = await blob.slice(manifestEntry.offset, manifestEntry.offset + 30).arrayBuffer();
    if (lfhBuf.byteLength < 30) return null;
    const lfhView = new DataView(lfhBuf);
    const fnLen = readUint16LE(lfhView, 26);
    const exLen = readUint16LE(lfhView, 28);
    const dataStart = manifestEntry.offset + 30 + fnLen + exLen;
    const dataEnd = dataStart + manifestEntry.compressedSize;
    if (dataEnd > blob.size) return null;

    if (manifestEntry.method === 0) {
      // Stored uncompressed
      const rawText = await blob.slice(dataStart, dataEnd).text();
      return JSON.parse(rawText);
    }

    if (manifestEntry.method === 8 && typeof DecompressionStream !== 'undefined') {
      // Deflate raw stream
      const stream = blob
        .slice(dataStart, dataEnd)
        .stream()
        .pipeThrough(new DecompressionStream('deflate-raw'));
      const rawText = await new Response(stream).text();
      return JSON.parse(rawText);
    }

    // Fallback: only load with JSZip if the entire archive is small (< 40 MB)
    if (blob.size < 40 * 1024 * 1024) {
      const zip = await JSZip.loadAsync(blob);
      const mf = zip.file(/(^|\/)voice-manifest\.json$/i)[0];
      if (mf) {
        const txt = await mf.async('text');
        return JSON.parse(txt);
      }
    }
  } catch {}
  return null;
}

/**
 * Inspects any audio pack `.zip` File or Blob cleanly and fast.
 */
export async function inspectAudioZipBlob(
  blob: Blob,
  fileName?: string
): Promise<InspectedAudioZipSummary> {
  const parsed = await readZipEntryNamesZeroDecompress(blob);
  if (!parsed.ok) {
    return {
      validZip: false,
      fileCount: 0,
      audioClipCount: 0,
      detectedLang: null,
      langCounts: { mr: 0, hi: 0, en: 0 },
      isMarkedPartial: false,
      manifestMode: null,
      manifestLang: null,
      error: 'Selected file is not a valid ZIP archive.'
    };
  }

  const manifest = await tryReadManifestJson(blob, parsed.manifestEntry);
  const manifestLang =
    normalizeManifestLang(manifest?.lang) ||
    (Array.isArray(manifest?.languages) && manifest.languages.length === 1
      ? normalizeManifestLang(manifest.languages[0])
      : null);
  const manifestMode = typeof manifest?.mode === 'string' ? manifest.mode.toLowerCase() : null;
  const filenameLooksPartial = /(?:partial|update|delta)/i.test(fileName || '');
  const isMarkedPartial =
    manifest?.isPartialUpdate === true || manifestMode === 'partial' || filenameLooksPartial;

  const langCounts: Record<Language, number> = { mr: 0, hi: 0, en: 0 };
  const uniqueAudioStems = new Set<string>();

  for (const name of parsed.entries) {
    if (!name || name.endsWith('/')) continue;
    if (!AUDIO_EXT_RE.test(name)) continue;
    const base = (name.split('/').pop() || name).toLowerCase();
    const stem = base.replace(AUDIO_EXT_RE, '');
    if (!stem) continue;
    if (uniqueAudioStems.has(stem)) continue;
    uniqueAudioStems.add(stem);

    // If manifest explicitly pins a single language, trust it; otherwise infer from clip naming
    const clipLang = manifestLang || inferLangFromClipPath(name);
    langCounts[clipLang] += 1;
  }

  const filenameLang = inferLangFromFilename(fileName);
  let detectedLang: Language | null = manifestLang || filenameLang;
  if (!detectedLang && uniqueAudioStems.size > 0) {
    const sorted = (['mr', 'hi', 'en'] as Language[]).sort((a, b) => langCounts[b] - langCounts[a]);
    if (langCounts[sorted[0]] > 0) {
      detectedLang = sorted[0];
    }
  }

  return {
    validZip: true,
    fileCount: parsed.entries.length,
    audioClipCount: uniqueAudioStems.size,
    detectedLang,
    langCounts,
    isMarkedPartial,
    manifestMode,
    manifestLang
  };
}

/**
 * Strictly validates that a ZIP blob is a FULL audio pack for the chosen language.
 * Blocks ALL partial packs and blocks wrong-language accidental overwrites!
 */
export async function validateFullLanguageAudioZip(
  blob: Blob,
  targetLang: Language,
  totalSpeciesCount: number,
  fileName?: string
): Promise<FullPackValidationResult> {
  const minRequiredClips = getMinFullPackClipCount(totalSpeciesCount);
  const summary = await inspectAudioZipBlob(blob, fileName);

  if (!summary.validZip) {
    return {
      ok: false,
      reason: summary.error || 'Selected file is not a valid ZIP archive.',
      summary,
      minRequiredClips
    };
  }

  if (summary.isMarkedPartial) {
    return {
      ok: false,
      reason:
        'Partial / Update audio ZIPs cannot be published. Only a complete FULL audio pack for this language is allowed.',
      summary,
      minRequiredClips
    };
  }

  if (summary.audioClipCount === 0) {
    return {
      ok: false,
      reason: 'No audio files (.m4a / .mp3 / .wav) found inside this ZIP.',
      summary,
      minRequiredClips
    };
  }

  // Block cross-language mismatch (e.g., uploading a Hindi ZIP when Marathi is selected!)
  if (summary.manifestLang && summary.manifestLang !== targetLang) {
    return {
      ok: false,
      reason: `Language mismatch: this ZIP is for ${summary.manifestLang.toUpperCase()}, but you selected ${targetLang.toUpperCase()}. Switch the language selector to ${summary.manifestLang.toUpperCase()} so you never overwrite the wrong language.`,
      summary,
      minRequiredClips
    };
  }

  const filenameLang = inferLangFromFilename(fileName);
  if (filenameLang && filenameLang !== targetLang) {
    return {
      ok: false,
      reason: `Filename indicates ${filenameLang.toUpperCase()} (${fileName}), but selected target is ${targetLang.toUpperCase()}. Please select ${filenameLang.toUpperCase()} to avoid replacing the wrong language.`,
      summary,
      minRequiredClips
    };
  }

  // Also check mixed multi-language ZIPs (all-in-one packs) — must be specific language only!
  const activeLangs = (['mr', 'hi', 'en'] as Language[]).filter((l) => summary.langCounts[l] >= 25);
  if (activeLangs.length > 1) {
    return {
      ok: false,
      reason: `This ZIP mixes multiple languages (${activeLangs.map((l) => l.toUpperCase()).join(' + ')}). Upload a single-language full pack for ${targetLang.toUpperCase()} only.`,
      summary,
      minRequiredClips
    };
  }

  if (summary.detectedLang && summary.detectedLang !== targetLang) {
    return {
      ok: false,
      reason: `Clips inside this ZIP belong to ${summary.detectedLang.toUpperCase()}, not ${targetLang.toUpperCase()}. Switch target language to ${summary.detectedLang.toUpperCase()}.`,
      summary,
      minRequiredClips
    };
  }

  if (summary.audioClipCount < minRequiredClips) {
    return {
      ok: false,
      reason: `Partial pack blocked: ZIP has ${summary.audioClipCount} of ${totalSpeciesCount} species clips (minimum ${minRequiredClips} required for a Full ${targetLang.toUpperCase()} Pack). Only full language audio packs can be published.`,
      summary,
      minRequiredClips
    };
  }

  return {
    ok: true,
    summary,
    minRequiredClips
  };
}
