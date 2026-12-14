/**
 * Synchronized Narration Timeline, Section Mapper & Photo Cue Resolver
 *
 * Maps each spoken paragraph of a species narration (works 100% offline with existing
 * MP3/M4A voice packs AND on-device TTS chunks) to:
 *  1. Its exact proportional time window [startFrac, endFrac]
 *  2. The matching DOM section card + detail sub-tab on SpeciesDetail
 *  3. Preferred slideshow photo keywords so visuals stay alive with the narrator
 */

import { GrassSpecies, Language } from '../types';
import type { AiVoiceSnapshot } from '../services/aiVoicePlayer';

export type SpeciesDetailTabKey =
  | 'profile'
  | 'ecology'
  | 'seed'
  | 'uses'
  | 'weed_control'
  | 'tree_overview'
  | 'tree_visuals'
  | 'tree_id'
  | 'tree_wildlife'
  | 'tree_medicinal';

export interface SpokenParagraphInput {
  index: number;
  id: string;
  label: string;
  text: string;
}

export interface NarrationCueSegment {
  index: number;
  id: string;
  label: string;
  domIds: string[]; // Ordered preference list of DOM element IDs to scroll to & glow
  requiredTab?: SpeciesDetailTabKey;
  startFrac: number;
  endFrac: number;
  photoKeywords: string[];
}

export interface NarrationSpeciesLayoutContext {
  plantType: GrassSpecies['plantType'];
  hasTreeId: boolean;
  hasTreeMedicinal: boolean;
  hasGrazingStageCard: boolean;
  hasSafetyBanner: boolean;
}

/**
 * Estimates spoken weight of a paragraph (character length + sentence pause weighting)
 * so proportional playback timelines align tightly with natural narration pacing.
 */
function computeSpokenWeight(text: string): number {
  const clean = String(text || '').trim();
  if (!clean) return 10;
  const pauseCount = (clean.match(/[.!?।,;:\n]/g) || []).length;
  return Math.max(24, clean.length + pauseCount * 10);
}

function mapBeatToSectionTarget(
  beatId: string,
  ctx: NarrationSpeciesLayoutContext
): {
  domIds: string[];
  requiredTab?: SpeciesDetailTabKey;
  photoKeywords: string[];
} {
  const { plantType, hasTreeId, hasTreeMedicinal, hasGrazingStageCard, hasSafetyBanner } = ctx;
  const isTree = plantType === 'tree';
  const isMedicinal = plantType === 'medicinal';
  const isWeed = plantType === 'weed';
  const isGrassOrLegume = !isTree && !isMedicinal && !isWeed;

  switch (beatId) {
    case 'intro_id':
      return {
        domIds: isTree && hasTreeId
          ? ['sec-sureshot-id', 'sec-id-anatomy']
          : ['sec-sureshot-id', 'sec-id-anatomy'],
        requiredTab: isTree ? (hasTreeId ? 'tree_id' : 'tree_overview') : 'profile',
        photoKeywords: ['habit', 'whole', 'meadow', 'canopy', 'tree', 'plant', 'field', 'overview']
      };

    case 'forage':
      return {
        domIds: hasGrazingStageCard
          ? ['sec-forage-grazing', 'sec-taste-palatability', 'sec-ecology-habitat']
          : ['sec-taste-palatability', 'sec-ecology-habitat', 'sec-sureshot-id'],
        requiredTab: isGrassOrLegume ? (hasGrazingStageCard ? 'profile' : 'ecology') : 'profile',
        photoKeywords: ['leaf', 'blade', 'foliage', 'stem', 'shoot', 'tuft', 'grazing', 'tender']
      };

    case 'uses':
      if (isMedicinal) {
        return {
          domIds: ['sec-uses-seeds', 'sec-id-anatomy'],
          requiredTab: 'uses',
          photoKeywords: ['flower', 'leaf', 'root', 'fruit', 'bark', 'inflorescence']
        };
      }
      if (isTree) {
        return {
          domIds: hasTreeMedicinal
            ? ['sec-uses-seeds', 'sec-ecology-habitat']
            : ['sec-ecology-habitat', 'sec-id-anatomy'],
          requiredTab: hasTreeMedicinal ? 'tree_medicinal' : 'tree_overview',
          photoKeywords: ['bark', 'trunk', 'flower', 'leaf', 'canopy', 'wood']
        };
      }
      if (isWeed) {
        return {
          domIds: ['sec-uses-seeds', 'sec-ecology-habitat'],
          requiredTab: 'weed_control',
          photoKeywords: ['flower', 'leaf', 'stem', 'habitat', 'patch']
        };
      }
      return {
        domIds: ['sec-id-anatomy', 'sec-ecology-habitat'],
        requiredTab: 'profile',
        photoKeywords: ['flower', 'stem', 'host', 'bark', 'cap', 'thallus', 'detail']
      };

    case 'wildlife_season':
      if (isTree) {
        return {
          domIds: ['sec-wildlife', 'sec-phenology-calendar', 'sec-uses-seeds'],
          requiredTab: 'tree_wildlife',
          photoKeywords: ['fruit', 'seed', 'pod', 'flower', 'blossom', 'canopy']
        };
      }
      return {
        domIds: ['sec-wildlife', 'sec-phenology-calendar', 'sec-uses-seeds'],
        requiredTab: isGrassOrLegume ? 'profile' : 'profile',
        photoKeywords: ['seed', 'spikelet', 'panicle', 'raceme', 'fruit', 'pod', 'flower', 'awn']
      };

    case 'safety_note':
      if (hasSafetyBanner) {
        return {
          domIds: ['sec-safety-banner', 'sec-phenology-calendar', 'sec-ecology-habitat'],
          requiredTab: undefined,
          photoKeywords: ['close', 'detail', 'fruit', 'seed', 'thorn', 'sap', 'flower']
        };
      }
      if (isTree) {
        return {
          domIds: ['sec-ecology-habitat', 'sec-phenology-calendar'],
          requiredTab: 'tree_overview',
          photoKeywords: ['habitat', 'forest', 'canopy', 'bark', 'whole']
        };
      }
      return {
        domIds: ['sec-uses-seeds', 'sec-phenology-calendar', 'sec-ecology-habitat'],
        requiredTab: 'seed',
        photoKeywords: ['seed', 'grain', 'spikelet', 'pod', 'fruit', 'harvest']
      };

    default:
      return {
        domIds: ['sec-sureshot-id', 'sec-id-anatomy'],
        requiredTab: isTree ? 'tree_overview' : 'profile',
        photoKeywords: []
      };
  }
}

/**
 * Builds the proportional narration cue timeline for a species.
 */
export function buildNarrationTimeline(
  paragraphs: SpokenParagraphInput[],
  ctx: NarrationSpeciesLayoutContext
): NarrationCueSegment[] {
  if (!paragraphs.length) return [];

  const weights = paragraphs.map((p) => computeSpokenWeight(p.text));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0) || 1;

  let cursor = 0;
  return paragraphs.map((p, idx) => {
    const startFrac = cursor / totalWeight;
    cursor += weights[idx];
    const endFrac = idx === paragraphs.length - 1 ? 1 : cursor / totalWeight;
    const mapping = mapBeatToSectionTarget(p.id, ctx);

    return {
      index: idx,
      id: p.id,
      label: p.label,
      domIds: mapping.domIds,
      requiredTab: mapping.requiredTab,
      startFrac,
      endFrac,
      photoKeywords: mapping.photoKeywords
    };
  });
}

/**
 * Resolves the active NarrationCueSegment from the live voice player snapshot.
 * Supports BOTH:
 *  - On-device TTS (exact paragraph index when reported)
 *  - Pre-recorded offline MP3/M4A voice packs & cloud streams (proportional currentTimeSec / durationSec)
 */
export function resolveActiveCueSegment(
  segments: NarrationCueSegment[],
  voiceSnap: AiVoiceSnapshot
): NarrationCueSegment | null {
  if (!segments.length) return null;
  if (voiceSnap.status !== 'playing' && voiceSnap.status !== 'paused') {
    return null;
  }

  // 1. If playing via offline_speech (chunked TTS) and paragraph index maps cleanly, prefer exact index
  if (
    voiceSnap.engine === 'offline_speech' &&
    voiceSnap.activeParagraphIndex >= 0 &&
    voiceSnap.activeParagraphIndex < segments.length
  ) {
    return segments[voiceSnap.activeParagraphIndex];
  }

  // 2. Time-proportional sync for MP3/M4A/WAV voice packs & streamed audio
  const dur = Number(voiceSnap.durationSec || 0);
  const cur = Math.max(0, Number(voiceSnap.currentTimeSec || 0));
  if (dur > 0.5) {
    const frac = Math.min(0.9999, Math.max(0, cur / dur));
    for (const seg of segments) {
      if (frac >= seg.startFrac && frac <= seg.endFrac) {
        return seg;
      }
    }
    return segments[segments.length - 1];
  }

  // 3. Fallback to activeParagraphIndex or first segment when starting
  if (
    voiceSnap.activeParagraphIndex >= 0 &&
    voiceSnap.activeParagraphIndex < segments.length
  ) {
    return segments[voiceSnap.activeParagraphIndex];
  }
  return segments[0];
}

/**
 * Picks the best matching slideshow photo index for the active narration beat,
 * checking photo captions/titles/part-labels first and falling back gently to
 * a beat-distributed photo index so multi-photo slideshows stay visually in sync.
 */
export function findBestPhotoIndexForCue(
  segment: NarrationCueSegment,
  photoDescriptors: string[],
  currentIndex: number
): number | null {
  const count = photoDescriptors.length;
  if (count <= 1) return null;

  // 1. Keyword match against photo metadata (part label, caption, title)
  if (segment.photoKeywords.length > 0) {
    for (const kw of segment.photoKeywords) {
      const rx = new RegExp(`\\b${kw}`, 'i');
      const matchedIdx = photoDescriptors.findIndex((desc) => rx.test(desc));
      if (matchedIdx >= 0) {
        return matchedIdx;
      }
    }
  }

  // 2. Gentle visual progression across gallery photos per narration beat (0 -> 1 -> 2 -> 3)
  const targetIdx = segment.index % count;
  if (targetIdx !== currentIndex) {
    return targetIdx;
  }
  return null;
}

/**
 * Localized "Now Narrating" micro-badge label.
 */
export function getNowNarratingBadgeText(lang: Language): string {
  if (lang === 'mr') return 'आता सांगत आहे';
  if (lang === 'hi') return 'अभी सुना रहे हैं';
  return 'Now Narrating';
}

export interface NarrationWordToken {
  id: string;
  wordIndex: number;
  localWordIndex: number;
  text: string;
  trailingSpace: string;
  startFrac: number;
  endFrac: number;
  startTimeSec: number;
  endTimeSec: number;
  charStartInParagraph: number;
  charEndInParagraph: number;
}

export interface NarrationSentenceToken {
  id: string;
  sentenceIndex: number;
  paragraphIndex: number;
  beatId: string;
  text: string;
  startFrac: number;
  endFrac: number;
  startTimeSec: number;
  endTimeSec: number;
  words: NarrationWordToken[];
}

export interface NarrationParagraphToken {
  index: number;
  id: string;
  label: string;
  domIds: string[];
  requiredTab?: SpeciesDetailTabKey;
  photoKeywords: string[];
  startFrac: number;
  endFrac: number;
  startTimeSec: number;
  endTimeSec: number;
  sentences: NarrationSentenceToken[];
}

export interface ActiveNarrationCursor {
  paragraphIndex: number;
  sentenceIndex: number;
  wordIndex: number;
  beatId: string;
  progressFrac: number;
}

/**
 * Splits a paragraph into readable sentences while preserving Devanagari (।) and English (.!?)
 * punctuation and avoiding splits inside decimal numbers (e.g. 2.5 cm).
 */
function splitParagraphIntoSentences(rawText: string): Array<{ text: string; startOffset: number }> {
  const clean = String(rawText || '').trim();
  if (!clean) return [];

  const results: Array<{ text: string; startOffset: number }> = [];
  const sentenceRegex = /[^.!?।]+(?:[.!?।]+(?=\s|$)|$)/g;
  let match: RegExpExecArray | null;
  let pendingText = '';
  let pendingStart = -1;

  while ((match = sentenceRegex.exec(clean)) !== null) {
    const piece = match[0];
    const trimmed = piece.trim();
    if (!trimmed) continue;

    // Avoid splitting on decimal points like "2.5" or single-letter abbreviations
    const endsWithDecimalDot = /\d\.$/.test(trimmed);
    if (pendingStart === -1) {
      pendingStart = match.index + piece.indexOf(trimmed[0]);
      pendingText = trimmed;
    } else {
      pendingText = `${pendingText} ${trimmed}`;
    }

    if (!endsWithDecimalDot) {
      results.push({ text: pendingText, startOffset: pendingStart });
      pendingText = '';
      pendingStart = -1;
    }
  }

  if (pendingText) {
    results.push({ text: pendingText, startOffset: Math.max(0, pendingStart) });
  }

  return results.length > 0 ? results : [{ text: clean, startOffset: 0 }];
}

/**
 * Estimates natural spoken weight of a single word (Devanagari/Latin length + punctuation breath).
 */
function computeWordSpokenWeight(word: string): number {
  const w = word.trim();
  if (!w) return 2;
  const base = Math.max(2.6, w.length * 0.92);
  if (/[.!?।]$/.test(w)) return base + 5.8;
  if (/[,;:—–-]$/.test(w)) return base + 2.8;
  return base;
}

/**
 * Builds a complete paragraph -> sentence -> word timestamp map for live karaoke highlighting,
 * smooth auto-scroll, and 1-tap seek-to-word/sentence across offline MP3/M4A voice packs & TTS.
 */
export function buildTimedNarrationTranscript(
  segments: NarrationCueSegment[],
  paragraphs: SpokenParagraphInput[],
  durationSec: number
): NarrationParagraphToken[] {
  if (!segments.length || !paragraphs.length) return [];

  const totalChars = paragraphs.reduce((acc, p) => acc + String(p.text || '').trim().length, 0);
  const effectiveDurationSec =
    Number.isFinite(durationSec) && durationSec > 0.5
      ? durationSec
      : Math.max(6, totalChars / 11.8);

  let globalSentenceIndex = 0;
  let globalWordIndex = 0;

  return segments.map((seg, pIdx) => {
    const paraText = String(paragraphs[pIdx]?.text || '').trim();
    const rawSentences = splitParagraphIntoSentences(paraText);
    const segSpan = Math.max(0.0001, seg.endFrac - seg.startFrac);

    // Pre-tokenize words per sentence and calculate weighted durations inside this paragraph
    const sentenceWordLists = rawSentences.map((s) => {
      const tokens: Array<{ text: string; offsetInSentence: number; weight: number }> = [];
      const wordRx = /\S+/g;
      let m: RegExpExecArray | null;
      while ((m = wordRx.exec(s.text)) !== null) {
        tokens.push({
          text: m[0],
          offsetInSentence: m.index,
          weight: computeWordSpokenWeight(m[0])
        });
      }
      return tokens;
    });

    const paraTotalWeight =
      sentenceWordLists.reduce(
        (sum, words) => sum + words.reduce((ws, w) => ws + w.weight, 0),
        0
      ) || 1;

    let weightCursor = 0;
    const sentences: NarrationSentenceToken[] = rawSentences.map((rawSent, sLocalIdx) => {
      const sIndex = globalSentenceIndex++;
      const wordEntries = sentenceWordLists[sLocalIdx];
      const sentStartFrac = seg.startFrac + (weightCursor / paraTotalWeight) * segSpan;

      const words: NarrationWordToken[] = wordEntries.map((entry, wLocalIdx) => {
        const wStartFrac = seg.startFrac + (weightCursor / paraTotalWeight) * segSpan;
        weightCursor += entry.weight;
        const wEndFrac =
          sLocalIdx === rawSentences.length - 1 && wLocalIdx === wordEntries.length - 1
            ? seg.endFrac
            : seg.startFrac + (weightCursor / paraTotalWeight) * segSpan;

        const charStartInParagraph = rawSent.startOffset + entry.offsetInSentence;
        const charEndInParagraph = charStartInParagraph + entry.text.length;

        return {
          id: `w_${pIdx}_${sIndex}_${wLocalIdx}`,
          wordIndex: globalWordIndex++,
          localWordIndex: wLocalIdx,
          text: entry.text,
          trailingSpace: wLocalIdx < wordEntries.length - 1 ? ' ' : '',
          startFrac: wStartFrac,
          endFrac: wEndFrac,
          startTimeSec: Number((wStartFrac * effectiveDurationSec).toFixed(2)),
          endTimeSec: Number((wEndFrac * effectiveDurationSec).toFixed(2)),
          charStartInParagraph,
          charEndInParagraph
        };
      });

      const sentEndFrac =
        sLocalIdx === rawSentences.length - 1
          ? seg.endFrac
          : seg.startFrac + (weightCursor / paraTotalWeight) * segSpan;

      return {
        id: `s_${pIdx}_${sIndex}`,
        sentenceIndex: sIndex,
        paragraphIndex: pIdx,
        beatId: seg.id,
        text: rawSent.text,
        startFrac: sentStartFrac,
        endFrac: sentEndFrac,
        startTimeSec: Number((sentStartFrac * effectiveDurationSec).toFixed(2)),
        endTimeSec: Number((sentEndFrac * effectiveDurationSec).toFixed(2)),
        words
      };
    });

    return {
      index: pIdx,
      id: seg.id,
      label: seg.label,
      domIds: seg.domIds,
      requiredTab: seg.requiredTab,
      photoKeywords: seg.photoKeywords,
      startFrac: seg.startFrac,
      endFrac: seg.endFrac,
      startTimeSec: Number((seg.startFrac * effectiveDurationSec).toFixed(2)),
      endTimeSec: Number((seg.endFrac * effectiveDurationSec).toFixed(2)),
      sentences
    };
  });
}

/**
 * Resolves the exact active paragraph, sentence, and word being spoken right now.
 * Uses Web Speech `onboundary` character indices whenever reported, and falls back
 * smoothly to exact audio playback timestamp (`currentTimeSec / durationSec`).
 */
export function resolveActiveNarrationCursor(
  transcript: NarrationParagraphToken[],
  voiceSnap: AiVoiceSnapshot
): ActiveNarrationCursor | null {
  if (!transcript.length) return null;
  if (voiceSnap.status !== 'playing' && voiceSnap.status !== 'paused') {
    return null;
  }

  // 1. Live Web Speech API `onboundary` exact word match when available
  if (
    voiceSnap.engine === 'offline_speech' &&
    voiceSnap.activeWordCharIndex >= 0 &&
    voiceSnap.activeSpokenChunkText &&
    voiceSnap.activeParagraphIndex >= 0 &&
    voiceSnap.activeParagraphIndex < transcript.length
  ) {
    const para = transcript[voiceSnap.activeParagraphIndex];
    const chunkText = voiceSnap.activeSpokenChunkText.trim();
    const fullParaText = para.sentences.map((s) => s.text).join(' ');
    const chunkOffset = chunkText ? fullParaText.indexOf(chunkText.slice(0, 24)) : -1;
    const targetCharIdx =
      chunkOffset >= 0 ? chunkOffset + voiceSnap.activeWordCharIndex : voiceSnap.activeWordCharIndex;

    for (const sent of para.sentences) {
      for (const w of sent.words) {
        if (targetCharIdx >= w.charStartInParagraph - 1 && targetCharIdx <= w.charEndInParagraph + 1) {
          return {
            paragraphIndex: para.index,
            sentenceIndex: sent.sentenceIndex,
            wordIndex: w.wordIndex,
            beatId: para.id,
            progressFrac: w.startFrac
          };
        }
      }
    }
  }

  // 2. Exact playback timestamp (`currentTimeSec / durationSec`) for offline MP3/M4A packs, streams & TTS clock
  const dur = Number(voiceSnap.durationSec || 0);
  const cur = Math.max(0, Number(voiceSnap.currentTimeSec || 0));
  if (dur > 0.35) {
    const frac = Math.min(0.9999, Math.max(0, cur / dur));
    for (const para of transcript) {
      if (frac >= para.startFrac && frac <= para.endFrac) {
        for (const sent of para.sentences) {
          if (frac >= sent.startFrac && frac <= sent.endFrac) {
            for (const w of sent.words) {
              if (frac >= w.startFrac && frac <= w.endFrac) {
                return {
                  paragraphIndex: para.index,
                  sentenceIndex: sent.sentenceIndex,
                  wordIndex: w.wordIndex,
                  beatId: para.id,
                  progressFrac: frac
                };
              }
            }
            const lastW = sent.words[sent.words.length - 1];
            return {
              paragraphIndex: para.index,
              sentenceIndex: sent.sentenceIndex,
              wordIndex: lastW ? lastW.wordIndex : 0,
              beatId: para.id,
              progressFrac: frac
            };
          }
        }
        const firstSent = para.sentences[0];
        return {
          paragraphIndex: para.index,
          sentenceIndex: firstSent ? firstSent.sentenceIndex : 0,
          wordIndex: firstSent?.words[0]?.wordIndex ?? 0,
          beatId: para.id,
          progressFrac: frac
        };
      }
    }
    const lastPara = transcript[transcript.length - 1];
    const lastSent = lastPara.sentences[lastPara.sentences.length - 1];
    const lastWord = lastSent?.words[lastSent.words.length - 1];
    return {
      paragraphIndex: lastPara.index,
      sentenceIndex: lastSent ? lastSent.sentenceIndex : 0,
      wordIndex: lastWord ? lastWord.wordIndex : 0,
      beatId: lastPara.id,
      progressFrac: 1
    };
  }

  // 3. Initial fallback when playback is just starting
  const pIdx =
    voiceSnap.activeParagraphIndex >= 0 && voiceSnap.activeParagraphIndex < transcript.length
      ? voiceSnap.activeParagraphIndex
      : 0;
  const para = transcript[pIdx];
  const sent = para.sentences[0];
  return {
    paragraphIndex: para.index,
    sentenceIndex: sent ? sent.sentenceIndex : 0,
    wordIndex: sent?.words[0]?.wordIndex ?? 0,
    beatId: para.id,
    progressFrac: para.startFrac
  };
}

