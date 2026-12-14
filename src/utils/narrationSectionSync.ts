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
