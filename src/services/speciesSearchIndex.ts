import MiniSearch, { SearchResult } from 'minisearch';
import { GrassSpecies } from '../types';

export interface SpeciesSearchDocument {
  id: string;
  marathiName: string;
  englishName: string;
  scientificName: string;
  localNames: string;
  taxonomy: string;
  plantType: string;
  medicinalInfo: string;
  habitatAndRegion: string;
  fieldTraits: string;
}

export interface SpeciesSearchHit {
  species: GrassSpecies;
  score: number;
  matchedTerms: string[];
  matchedFields: string[];
}

const INDEX_STORAGE_KEY = 'pench_minisearch_species_index_v1';
const INDEX_SIG_STORAGE_KEY = 'pench_minisearch_species_sig_v1';

const INDEX_FIELDS: Array<keyof Omit<SpeciesSearchDocument, 'id'>> = [
  'marathiName',
  'englishName',
  'scientificName',
  'localNames',
  'taxonomy',
  'plantType',
  'medicinalInfo',
  'habitatAndRegion',
  'fieldTraits'
];

const FIELD_BOOSTS: Record<string, number> = {
  marathiName: 4.5,
  englishName: 4.0,
  scientificName: 4.2,
  localNames: 3.5,
  taxonomy: 2.2,
  plantType: 1.6,
  medicinalInfo: 1.8,
  habitatAndRegion: 1.4,
  fieldTraits: 1.1
};

/**
 * Unicode- & Devanagari-safe tokenizer:
 * Splits on whitespace and punctuation while preserving Devanagari vowel matras, halants,
 * anusvara, and Latin characters intact.
 */
function tokenizeSpeciesText(text: string): string[] {
  if (!text) return [];
  return text
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .split(/[\s,.;:/()[\]{}"'?!|–—\-।•▪►★☆✓✔+&]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function normalizeSearchTerm(term: string): string {
  return term
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .toLowerCase()
    .trim();
}

function getMiniSearchOptions() {
  return {
    idField: 'id',
    fields: INDEX_FIELDS as string[],
    storeFields: [] as string[],
    tokenize: tokenizeSpeciesText,
    processTerm: (term: string) => {
      const clean = normalizeSearchTerm(term);
      return clean.length >= 1 ? clean : null;
    }
  };
}

function buildSearchDocument(sp: GrassSpecies): SpeciesSearchDocument {
  const localNames = (sp.localNames || []).join(' ');
  const taxonomy = [sp.family, sp.subfamily, sp.tribe, sp.habit, sp.treeCategory, sp.weedCategory]
    .filter(Boolean)
    .join(' ');

  const plantTypeLabels: Record<string, string> = {
    grass: 'grass gavat गवत घास fodder चारा poaceae',
    legume: 'legume sheng शेंगवर्गीय fabaceae nitrogen fodder चारा',
    tree: 'tree vruksha vanvruksha वनवृक्ष झाड वृक्ष पेड़ timber',
    medicinal: 'medicinal vanavshadi वनौषधी औषधी औषधीय ayurveda herb',
    weed: 'weed tan तण खरपतवार invasive toxic विषारी'
  };

  const medicinalInfo = [
    sp.medicinalUses,
    sp.medicinalUsesMr,
    sp.partsUsed,
    sp.partsUsedMr,
    sp.preparationMethod,
    sp.preparationMethodMr,
    sp.safetyWarning,
    sp.safetyWarningMr,
    ...(sp.ailmentsTreated || []),
    ...(sp.therapeuticActions || [])
  ]
    .filter(Boolean)
    .join(' ');

  const habitatAndRegion = [
    sp.habitat,
    sp.distributionInMH,
    sp.floweringSeason,
    sp.seedCharacteristics,
    sp.seedAppearance
  ]
    .filter(Boolean)
    .join(' ');

  const fieldTraits = [
    sp.keyDiagnosticFeatures,
    sp.inflorescenceLook,
    sp.chewingFieldDiagnostic,
    sp.nutritiveValue,
    sp.ecologicalRole,
    sp.podCharacteristics,
    sp.nitrogenFixation,
    sp.weedImpactEn,
    sp.weedImpactMr,
    sp.weedControlEn,
    sp.weedControlMr,
    sp.treeIdentification?.barkAndTrunkEn,
    sp.treeIdentification?.barkAndTrunkMr,
    sp.treeIdentification?.leavesPatternEn,
    sp.treeIdentification?.leavesPatternMr,
    sp.treeIdentification?.flowersAndFruitEn,
    sp.treeIdentification?.flowersAndFruitMr,
    sp.treeIdentification?.crownAndHabitEn,
    sp.treeIdentification?.crownAndHabitMr,
    sp.treeIdentification?.fieldQuickCheckEn,
    sp.treeIdentification?.fieldQuickCheckMr,
    sp.treeIdentification?.similarSpeciesDiffEn,
    sp.treeIdentification?.similarSpeciesDiffMr,
    sp.treeWildlife?.howUsefulToAnimalsEn,
    sp.treeWildlife?.howUsefulToAnimalsMr,
    ...(sp.treeWildlife?.animalsEn || []),
    ...(sp.treeWildlife?.animalsMr || []),
    ...(sp.treeWildlife?.birdsEn || []),
    ...(sp.treeWildlife?.birdsMr || [])
  ]
    .filter(Boolean)
    .join(' ');

  return {
    id: sp.id,
    marathiName: sp.marathiName || '',
    englishName: sp.englishName || '',
    scientificName: sp.scientificName || '',
    localNames,
    taxonomy,
    plantType: plantTypeLabels[sp.plantType || 'grass'] || '',
    medicinalInfo,
    habitatAndRegion,
    fieldTraits
  };
}

function computeCatalogSignature(speciesList: GrassSpecies[]): string {
  const len = speciesList.length;
  if (len === 0) return 'empty';
  const first = speciesList[0]?.id || '';
  const mid = speciesList[Math.floor(len / 2)]?.id || '';
  const last = speciesList[len - 1]?.id || '';
  // Include a lightweight checksum over IDs and marathiName lengths so edits trigger re-indexing
  let hash = len * 31;
  for (let i = 0; i < len; i++) {
    const sp = speciesList[i];
    hash = ((hash << 5) - hash + (sp.id?.length || 0) + (sp.marathiName?.length || 0)) | 0;
  }
  return `v1:${len}:${first}:${mid}:${last}:${hash}`;
}

class OfflineSpeciesSearchEngine {
  private miniSearch: MiniSearch<SpeciesSearchDocument> | null = null;
  private speciesById = new Map<string, GrassSpecies>();
  private currentSignature = '';

  /**
   * Ensures the MiniSearch full-text index is synchronized with the current catalog.
   * Hydrates instantaneously from serialized localStorage JSON when offline and signature matches.
   */
  public syncCatalog(speciesList: GrassSpecies[]): void {
    const sig = computeCatalogSignature(speciesList);
    if (this.miniSearch && this.currentSignature === sig) {
      return;
    }

    this.speciesById = new Map(speciesList.map((sp) => [sp.id, sp]));
    this.currentSignature = sig;

    // Attempt instant hydration from offline localStorage cache
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const storedSig = localStorage.getItem(INDEX_SIG_STORAGE_KEY);
        const storedJson = localStorage.getItem(INDEX_STORAGE_KEY);
        if (storedSig === sig && storedJson) {
          this.miniSearch = MiniSearch.loadJSON<SpeciesSearchDocument>(
            storedJson,
            getMiniSearchOptions()
          );
          return;
        }
      } catch {
        // Fallback to fresh in-memory build below
      }
    }

    // Build full-text index directly in memory (fast: ~15ms for 364 species)
    const index = new MiniSearch<SpeciesSearchDocument>(getMiniSearchOptions());
    const docs = speciesList.map(buildSearchDocument);
    index.addAll(docs);
    this.miniSearch = index;

    // Persist serialized index for zero-latency offline startup
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const serialized = JSON.stringify(index.toJSON());
        // Guard against tight storage quotas (~1.8MB cap)
        if (serialized.length < 1_800_000) {
          localStorage.setItem(INDEX_STORAGE_KEY, serialized);
          localStorage.setItem(INDEX_SIG_STORAGE_KEY, sig);
        }
      } catch {
        // Ignore quota errors; in-memory index remains 100% functional offline
      }
    }
  }

  /**
   * Real-time, offline fuzzy + prefix full-text search across all indexed species fields.
   */
  public search(
    speciesList: GrassSpecies[],
    rawQuery: string,
    limit?: number
  ): SpeciesSearchHit[] {
    const trimmed = (rawQuery || '').trim();
    if (!trimmed) return [];

    this.syncCatalog(speciesList);
    if (!this.miniSearch) return [];

    const queryTokens = tokenizeSpeciesText(trimmed);
    const searchOpts = {
      boost: FIELD_BOOSTS,
      prefix: true,
      fuzzy: (term: string) => {
        if (term.length >= 6) return 0.25;
        if (term.length >= 4) return 0.25;
        if (term.length === 3) return 0.2;
        return false;
      },
      weights: {
        fuzzy: 0.45,
        prefix: 0.75
      }
    };

    // 1. High-precision AND match across all query tokens
    let rawResults: SearchResult[] = this.miniSearch.search(trimmed, {
      ...searchOpts,
      combineWith: 'AND'
    });

    // 2. If multi-word query had no strict AND hits, gracefully fall back to OR fuzzy matching
    if (rawResults.length === 0 && queryTokens.length > 1) {
      rawResults = this.miniSearch.search(trimmed, {
        ...searchOpts,
        combineWith: 'OR'
      });
    }

    const hits: SpeciesSearchHit[] = [];
    const seenIds = new Set<string>();

    for (const r of rawResults) {
      const sp = this.speciesById.get(String(r.id));
      if (!sp || seenIds.has(sp.id)) continue;
      seenIds.add(sp.id);

      const matchedFieldsSet = new Set<string>();
      if (r.match) {
        Object.values(r.match).forEach((fields) => {
          fields.forEach((f) => matchedFieldsSet.add(f));
        });
      }

      hits.push({
        species: sp,
        score: r.score,
        matchedTerms: r.terms || [],
        matchedFields: Array.from(matchedFieldsSet)
      });
    }

    // 3. Substring safety net for mid-word Devanagari / short 1–2 char queries (e.g. "वेल" inside "गुळवेल")
    const normQ = normalizeSearchTerm(trimmed);
    if (normQ.length >= 2 && hits.length < (limit || 20)) {
      for (const sp of speciesList) {
        if (seenIds.has(sp.id)) continue;
        const inMarathi = normalizeSearchTerm(sp.marathiName || '').includes(normQ);
        const inEnglish = normalizeSearchTerm(sp.englishName || '').includes(normQ);
        const inSci = normalizeSearchTerm(sp.scientificName || '').includes(normQ);
        const inLocal = (sp.localNames || []).some((l) =>
          normalizeSearchTerm(l).includes(normQ)
        );
        if (inMarathi || inEnglish || inSci || inLocal) {
          seenIds.add(sp.id);
          hits.push({
            species: sp,
            score: inMarathi || inEnglish || inSci ? 2.5 : 1.5,
            matchedTerms: [normQ],
            matchedFields: [
              inMarathi
                ? 'marathiName'
                : inEnglish
                ? 'englishName'
                : inSci
                ? 'scientificName'
                : 'localNames'
            ]
          });
        }
      }
    }

    return typeof limit === 'number' ? hits.slice(0, limit) : hits;
  }

  /**
   * Returns a fast lookup map of speciesId -> relevance score for filtering & ranking existing lists.
   */
  public searchScoreMap(speciesList: GrassSpecies[], rawQuery: string): Map<string, number> {
    const hits = this.search(speciesList, rawQuery);
    const map = new Map<string, number>();
    for (const h of hits) {
      map.set(h.species.id, h.score);
    }
    return map;
  }

  public getIndexedCount(): number {
    return this.miniSearch?.documentCount || 0;
  }
}

export const speciesSearchIndex = new OfflineSpeciesSearchEngine();
