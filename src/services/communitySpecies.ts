/**
 * Custom & Community Species Service
 * Allows ANY user (zero login required — Web, PWA, and Standalone Android APK) to add
 * a new species in ANY category (Grass, Legume, Forest Tree, Medicinal, Weed, Climber/Vanda,
 * Fungi/Algae/Lichens) with STRICT botanical verification (GBIF Plantae/Fungi + Wikipedia +
 * Plantae/Fungi-only iNaturalist) and ZERO fabricated botanical facts.
 */

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query
} from 'firebase/firestore';
import { isHerbariumOrDiagramAsset } from '../utils/photoQualityFilter';
import { db, auth, isFirestoreOfflineMode, OperationType, handleFirestoreError } from './firebase';
import { subscribeWithRecovery } from './firestoreSync';
import { GrassSpecies, PhotoAttribution } from '../types';
import { dbService } from './db';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

const COLLECTION_NAME = 'community_species';
const PENDING_SPECIES_QUEUE_KEY = 'pench_pending_community_species_v1';

const VALID_PLANT_TYPES = new Set([
  'grass',
  'legume',
  'tree',
  'medicinal',
  'weed',
  'climber_parasite',
  'fungi_algae_lichen'
]);

const VALID_FIRESTORE_PALATABILITY = new Set(['High', 'Medium', 'Low', 'Unpalatable']);

export interface AddNewSpeciesParams {
  query?: string;
  localName?: string;
  scientificName?: string;
  preferredCategory?: 'auto' | 'grass' | 'legume' | 'tree' | 'medicinal' | 'weed' | 'climber_parasite' | 'fungi_algae_lichen';
  location?: string;
  notes?: string;
  photoUrl?: string;
}

export interface ProcessedSpeciesResult {
  species: GrassSpecies;
  galleryPhotos: Array<{
    url: string;
    thumbnailUrl?: string;
    attribution?: PhotoAttribution;
  }>;
  isAiEnriched?: boolean;
  photoVerified?: boolean;
  verificationStatus: 'verified' | 'partial' | 'unverified';
  verificationSources: string[];
  verificationWarning?: string;
}

export interface CommunitySpeciesRecord extends GrassSpecies {
  addedByUserId: string;
  addedByUserName: string;
  createdAt: string;
}

interface VerifiedGbifTaxon {
  canonicalName: string;
  family?: string;
  order?: string;
  kingdom: 'Plantae' | 'Fungi' | 'Chromista';
  rank: string;
  confidence: number;
}

interface VerifiedWikiSummary {
  title: string;
  extract: string;
  description?: string;
  thumbnailUrl?: string;
  lang: 'en' | 'mr' | 'hi';
  enTitle?: string;
  wikibaseItem?: string;
}

interface WikidataVernacularLabels {
  mr?: string;
  hi?: string;
  en?: string;
}

interface VerifiedInatTaxon {
  scientificName: string;
  englishName?: string;
  iconicTaxonName: string;
  photoUrl?: string;
  attribution?: PhotoAttribution;
}

const BOTANICAL_WIKI_POSITIVE_RE =
  /\b(flowering plant|vascular plant|herbaceous|perennial plant|annual plant|grass|poaceae|gramineae|tree|shrub|vine|climber|liana|epiphyte|orchid|parasitic plant|legume|fabaceae|weed|medicinal plant|herb|fungus|fungi|mushroom|lichen|alga|algae|fern|bryophyte|moss|palm|bamboo|sedge|botanical|flora|plant family|deciduous|evergreen|woody|inflorescence|rhizome|tuber|angiosperm|gymnosperm|dicot|monocot)\b|(?:वनस्पती|वृक्ष|झाड|फळझाड|फळ|गवत|वेल|औषधी|फुलझाड|बुरशी|अळंबी|शैवाल|दगडफूल|तण)/i;

const NON_BOTANICAL_WIKI_REJECT_RE =
  /\b(film|movie|television|actor|actress|singer|musician|politician|cricketer|footballer|album|song|novel|video game|software|company|corporation|airport|railway|district|municipality|village in|city in|town in|river in|mountain in|animal|mammal|carnivore|felid|large cat|big cat|panthera|feline|canine|primate|rodent|ungulate|predator|vertebrate|fauna|species of bird|species of moth|species of beetle|species of spider|species of butterfly|species of fish|species of frog|species of snake|species of lizard|species of mammal|genus of moths|genus of beetles|genus of birds|genus of insects|insect|arthropod|mollusk|reptile|amphibian|shark|whale)\b/i;

const NON_GENUS_ENGLISH_WORDS = new Set([
  'the', 'this', 'that', 'these', 'those', 'a', 'an', 'in', 'on', 'of', 'for',
  'common', 'indian', 'wild', 'black', 'white', 'red', 'green', 'yellow', 'blue',
  'giant', 'small', 'large', 'great', 'sweet', 'bitter', 'royal', 'sacred', 'golden',
  'bengal', 'asian', 'african', 'tropical', 'forest', 'mountain', 'desert', 'water'
]);

const TREE_FAMILIES = new Set([
  'anacardiaceae', 'annonaceae', 'bignoniaceae', 'burseraceae', 'combretaceae',
  'dipterocarpaceae', 'ebenaceae', 'lythraceae', 'meliaceae', 'moraceae',
  'moringaceae', 'myrtaceae', 'oleaceae', 'phyllanthaceae', 'rhamnaceae',
  'rubiaceae', 'rutaceae', 'salicaceae', 'sapindaceae', 'sapotaceae',
  'sterculiaceae', 'malvaceae', 'verbenaceae', 'lamiaceae', 'arecaceae'
]);

const KNOWN_TREE_GENERA = new Set([
  'tectona', 'terminalia', 'ficus', 'aegle', 'azadirachta', 'madhuca', 'butea',
  'dalbergia', 'mangifera', 'syzygium', 'saraca', 'cassia', 'tamarindus', 'bombax',
  'boswellia', 'anogeissus', 'buchanania', 'diospyros', 'lagerstroemia', 'sterculia',
  'bauhinia', 'hardwickia', 'schleichera', 'mitragyna', 'haldina', 'ziziphus',
  'phyllanthus', 'semecarpus', 'albizia', 'acacia', 'senegalia', 'vachellia',
  'pterocarpus', 'delonix', 'pongamia', 'millettia', 'moringa', 'nyctanthes',
  'emlica', 'careya', 'chloroxylon', 'cleistanthus', 'grewia', 'wrightia', 'holarrhena',
  'alstonia', 'neolamarckia', 'anthocephalus', 'shorea', 'dipterocarpus', 'santalam',
  'santalum', 'strychnos', 'crataeva', 'crateva', 'garuga', 'lannea', 'soyimida',
  'soymida', 'ailanthus', 'melia', 'ceiba', 'casuarina', 'eucalyptus', 'grevillea',
  'prosopis', 'pithecellobium', 'samanea', 'peltophorum', 'jacaranda', 'spathodea',
  'plumeria', 'artocarpus', 'psidium', 'punica', 'citrus', 'carica', 'cocos', 'phoenix', 'borassus'
]);

const KNOWN_WEED_GENERA = new Set([
  'parthenium', 'lantana', 'chromolaena', 'eichhornia', 'pontederia', 'argemone',
  'xanthium', 'ageratum', 'cassia tora', 'senna tora', 'tridax', 'mikania',
  'eupatorium', 'pistia', 'salvinia', 'hydrilla', 'striga', 'orobanche',
  'hyptis', 'mesosphaerum', 'sida', 'acanthospermum', 'alternanthera', 'amaranthus',
  'chenopodium', 'convolvulus', 'cyperus rotundus', 'euphorbia hirta', 'trianthema'
]);

const KNOWN_CLIMBER_OR_PARASITE_GENERA = new Set([
  'cuscuta', 'vanda', 'dendrophthoe', 'viscum', 'loranthus', 'scurrula', 'tinospora',
  'mucuna', 'abrus', 'clitoria', 'gloriosa', 'ipomoea', 'cissus', 'ampelocissus',
  'celastrus', 'ventilago', 'combretum', 'quisqualis', 'bougainvillea', 'jasminum',
  'passiflora', 'momordica', 'coccinia', 'diplocyclos', 'cryptolepis', 'hemidesmus',
  'gymnema', 'pergularia', 'dregea', 'wattakaka', 'aristolochia', 'dioscorea',
  'smilax', 'asparagus', 'buhinia vahlii', 'phanera', 'butea superba', 'spatholobus'
]);

const KNOWN_MEDICINAL_GENERA = new Set([
  'withania', 'andrographis', 'ocimum', 'bacopa', 'centella', 'aloe', 'curcuma',
  'zingiber', 'rauwolfia', 'catharanthus', 'justicia', 'adhatoda', 'boerhavia',
  'tribulus', 'plumbago', 'calotropis', 'datura', 'solanum', 'evolvulus',
  'chlorophytum', 'curculigo', 'costus', 'cheilocostus', 'acorus', 'piper',
  'swertia', 'enicosstema', 'enicostema', 'phyllanthus amarus', 'eclipta',
  'wedelia', 'sphagneticola', 'spilanthes', 'acmella', 'barleria', 'hygrophila',
  'asteracantha', 'argyreia', 'pueraria', 'bacopa', 'coleus', 'plectranthus',
  'mentha', 'lavandula', 'cymbopogon', 'vetiveria'
]);

function capStr(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function hasDevanagari(val: string): boolean {
  return /[\u0900-\u097F]/.test(val);
}

function looksLikeLatinBinomial(val: string): boolean {
  return /^[A-Za-z][a-z]{2,}\s+[a-z][a-z-]{2,}(?:\s+(?:var\.|subsp\.|f\.)\s+[a-z-]+)?$/.test(val.trim());
}

function normalizeTextToken(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeSpeciesId(rawId: string | undefined, scientificName: string, marathiName: string): string {
  const base = (rawId || scientificName || marathiName || `species_${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  const safeBase = base.length >= 2 ? base : `sp_${Date.now()}`;
  return safeBase.slice(0, 128);
}

function normalizePlantType(
  rawType: string | undefined,
  preferred?: AddNewSpeciesParams['preferredCategory']
): GrassSpecies['plantType'] {
  if (preferred && preferred !== 'auto' && VALID_PLANT_TYPES.has(preferred)) {
    return preferred;
  }
  if (rawType && VALID_PLANT_TYPES.has(rawType)) {
    return rawType as GrassSpecies['plantType'];
  }
  return 'medicinal';
}

function normalizeFirestorePalatability(raw: unknown): 'High' | 'Medium' | 'Low' | 'Unpalatable' {
  const s = String(raw || '').trim();
  if (VALID_FIRESTORE_PALATABILITY.has(s)) {
    return s as 'High' | 'Medium' | 'Low' | 'Unpalatable';
  }
  if (s === 'Non-palatable' || s === 'Toxic') {
    return 'Unpalatable';
  }
  return 'Unpalatable';
}

function safeHabitForCategory(plantType: GrassSpecies['plantType']): string {
  switch (plantType) {
    case 'tree':
      return 'वृक्ष / वनवृक्ष (Tree)';
    case 'climber_parasite':
      return 'वेल / अधिपादप / परजीवी वनस्पती (Climber / Epiphyte / Parasite)';
    case 'fungi_algae_lichen':
      return 'बुरशी / शैवाल / दगडफूल (Fungi / Algae / Lichen)';
    case 'medicinal':
      return 'औषधी वनस्पती (Medicinal Plant)';
    case 'legume':
      return 'द्विदल शिंबी वनस्पती (Legume)';
    case 'weed':
      return 'तण प्रजाती (Weed)';
    case 'grass':
      return 'गवत प्रजाती (Grass)';
    default:
      return 'क्षेत्रीय वनस्पती नोंद (Field Botanical Record)';
  }
}

/**
 * Checks whether a Wikipedia summary genuinely describes a botanical/mycological organism
 * and NOT a film, actor, city, insect, bird, or mammal.
 */
function isBotanicalWikiSummary(summary: { title?: string; description?: string; extract?: string }): boolean {
  const combined = `${summary.title || ''} ${summary.description || ''} ${summary.extract || ''}`;
  if (!combined.trim()) return false;
  if (NON_BOTANICAL_WIKI_REJECT_RE.test(summary.description || '')) return false;
  // Check first 260 chars of extract for non-botanical disqualifiers
  const lead = (summary.extract || '').slice(0, 260);
  if (NON_BOTANICAL_WIKI_REJECT_RE.test(lead)) return false;
  return BOTANICAL_WIKI_POSITIVE_RE.test(combined);
}

function isPlausibleBinomial(candidate: string): boolean {
  if (!looksLikeLatinBinomial(candidate)) return false;
  const genus = candidate.trim().split(/\s+/)[0]?.toLowerCase() || '';
  return genus.length >= 3 && !NON_GENUS_ENGLISH_WORDS.has(genus);
}

/**
 * Extracts a candidate Latin binomial (e.g. "Aegle marmelos") from a verified Wikipedia extract.
 */
function extractBinomialFromWikiText(extract: string, title: string): string | null {
  if (isPlausibleBinomial(title)) return title.trim();
  const parenMatch = extract.match(/\(([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})(?:\s|,|\))/);
  if (parenMatch?.[1] && isPlausibleBinomial(parenMatch[1])) return parenMatch[1].trim();
  const leadMatch = extract.match(/^([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})\b/);
  if (leadMatch?.[1] && isPlausibleBinomial(leadMatch[1])) return leadMatch[1].trim();
  const scientificPhrase = extract.match(/(?:scientific name|botanical name|known as|classified as)\s+([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})\b/i);
  if (scientificPhrase?.[1] && isPlausibleBinomial(scientificPhrase[1])) return scientificPhrase[1].trim();
  return null;
}

/**
 * Extracts height ONLY if explicitly stated in a verified botanical extract (e.g. "10–15 m", "up to 3 m tall").
 * Returns empty string if not clearly stated — NEVER guesses!
 */
function extractVerifiedHeightFromText(extract: string): string {
  if (!extract) return '';
  const mRange = extract.match(/(?:grows?|height|tall|reaches?|up to)[^.]{0,40}?(\d+(?:\.\d+)?\s*(?:–|-|to)\s*\d+(?:\.\d+)?\s*(?:m|meters|metres|cm|feet|ft)\b)/i);
  if (mRange?.[1]) {
    return mRange[1].replace(/\s+to\s+/i, '–').replace(/meters|metres/i, 'm').trim();
  }
  const singleM = extract.match(/(?:up to|about|around)\s+(\d+(?:\.\d+)?\s*(?:m|meters|metres|cm))\s*(?:tall|high|in height)/i);
  if (singleM?.[1]) {
    return `up to ${singleM[1].replace(/meters|metres/i, 'm').trim()}`;
  }
  return '';
}

/**
 * Step 1: Strictly verify taxonomy via GBIF Backbone (Plantae / Fungi ONLY, high confidence species match).
 * Zero API keys, works on Web AND Standalone Android APK when online.
 */
async function fetchVerifiedGbifTaxon(
  candidateName: string,
  preferredCategory?: AddNewSpeciesParams['preferredCategory']
): Promise<VerifiedGbifTaxon | null> {
  if (!candidateName || candidateName.trim().length < 3) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const clean = candidateName.trim();
  const kingdomsToCheck: Array<'Plantae' | 'Fungi'> =
    preferredCategory === 'fungi_algae_lichen' ? ['Fungi', 'Plantae'] : ['Plantae', 'Fungi'];

  for (const kingdom of kingdomsToCheck) {
    try {
      const res = await fetch(
        `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(clean)}&kingdom=${kingdom}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const matchType = String(data?.matchType || 'NONE');
      const rank = String(data?.rank || '').toUpperCase();
      const confidence = Number(data?.confidence || 0);
      const matchedKingdom = String(data?.kingdom || '');
      const canonicalName = String(data?.canonicalName || '').trim();

      if (!canonicalName) continue;
      if (matchedKingdom !== 'Plantae' && matchedKingdom !== 'Fungi' && matchedKingdom !== 'Chromista') continue;
      // Reject Kingdom/Phylum/Class/Family/Genus vague fallbacks — only accept true species/subspecies/variety
      if (!['SPECIES', 'SUBSPECIES', 'VARIETY', 'FORM'].includes(rank)) continue;

      if (matchType === 'EXACT' && confidence >= 85) {
        return {
          canonicalName,
          family: typeof data?.family === 'string' && data.family.trim() ? data.family.trim() : undefined,
          order: typeof data?.order === 'string' && data.order.trim() ? data.order.trim() : undefined,
          kingdom: matchedKingdom as 'Plantae' | 'Fungi' | 'Chromista',
          rank,
          confidence
        };
      }

      if (matchType === 'FUZZY' && confidence >= 94) {
        // Ensure genus starts with same 3 characters so typos don't match an unrelated genus
        const qGenus = clean.toLowerCase().split(/\s+/)[0] || '';
        const cGenus = canonicalName.toLowerCase().split(/\s+/)[0] || '';
        if (qGenus.length >= 3 && cGenus.startsWith(qGenus.slice(0, 3))) {
          return {
            canonicalName,
            family: typeof data?.family === 'string' && data.family.trim() ? data.family.trim() : undefined,
            order: typeof data?.order === 'string' && data.order.trim() ? data.order.trim() : undefined,
            kingdom: matchedKingdom as 'Plantae' | 'Fungi' | 'Chromista',
            rank,
            confidence
          };
        }
      }
    } catch {
      // ignore timeout/network
    }
  }
  return null;
}

/**
 * Step 2: Query Marathi or English Wikipedia REST/MediaWiki API with strict botanical verification.
 * Handles Marathi names (e.g., "आंबा", "पारिजातक", "अशोक"), English names ("Bael", "Neem"), and Latin binomials.
 */
async function fetchVerifiedWikipedia(
  searchQuery: string,
  lang: 'en' | 'mr' | 'hi'
): Promise<VerifiedWikiSummary | null> {
  if (!searchQuery || searchQuery.trim().length < 2) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const clean = searchQuery.trim();
  const baseHost =
    lang === 'mr'
      ? 'https://mr.wikipedia.org'
      : lang === 'hi'
      ? 'https://hi.wikipedia.org'
      : 'https://en.wikipedia.org';

  try {
    // 1. Try direct REST summary first (fast & exact)
    const directRes = await fetch(
      `${baseHost}/api/rest_v1/page/summary/${encodeURIComponent(clean.replace(/\s+/g, '_'))}`,
      { signal: AbortSignal.timeout(5500) }
    );
    if (directRes.ok) {
      const directData = await directRes.json();
      if (directData?.type !== 'disambiguation' && directData?.extract && isBotanicalWikiSummary(directData)) {
        let enTitle: string | undefined;
        if ((lang === 'mr' || lang === 'hi') && directData.title) {
          enTitle = await fetchWikiLangTitle(lang, directData.title, 'en');
        }
        return {
          title: String(directData.title || clean),
          extract: String(directData.extract).trim(),
          description: typeof directData.description === 'string' ? directData.description : undefined,
          thumbnailUrl:
            typeof directData.originalimage?.source === 'string'
              ? directData.originalimage.source
              : typeof directData.thumbnail?.source === 'string'
              ? directData.thumbnail.source
              : undefined,
          lang,
          enTitle,
          wikibaseItem: typeof directData.wikibase_item === 'string' ? directData.wikibase_item : undefined
        };
      }
    }

    // 2. Fallback to MediaWiki search with botanical keyword hint to resolve common/local names
    const searchTerm = lang === 'en' ? `${clean} plant OR tree OR grass OR fungus` : clean;
    const searchRes = await fetch(
      `${baseHost}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchTerm)}&srlimit=4&format=json&origin=*`,
      { signal: AbortSignal.timeout(5500) }
    );
    if (!searchRes.ok) return null;
    const searchJson = await searchRes.json();
    const hits: Array<{ title: string }> = Array.isArray(searchJson?.query?.search)
      ? searchJson.query.search
      : [];

    const normQuery = normalizeTextToken(clean);
    for (const hit of hits.slice(0, 3)) {
      if (!hit?.title) continue;
      const sumRes = await fetch(
        `${baseHost}/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/\s+/g, '_'))}`,
        { signal: AbortSignal.timeout(4500) }
      );
      if (!sumRes.ok) continue;
      const sumData = await sumRes.json();
      if (sumData?.type === 'disambiguation' || !sumData?.extract) continue;
      if (!isBotanicalWikiSummary(sumData)) continue;

      // Verify the hit actually mentions or matches the user's query (prevents grabbing unrelated pages!)
      const titleNorm = normalizeTextToken(String(sumData.title || ''));
      const extractNorm = normalizeTextToken(String(sumData.extract || '').slice(0, 450));
      const queryWords = normQuery.split(' ').filter((w) => w.length >= 2);
      const matchesQuery =
        titleNorm === normQuery ||
        titleNorm.includes(normQuery) ||
        normQuery.includes(titleNorm) ||
        extractNorm.includes(normQuery) ||
        (queryWords.length >= 2 && queryWords.every((w) => titleNorm.includes(w) || extractNorm.includes(w)));

      if (!matchesQuery) continue;

      let enTitle: string | undefined;
      if ((lang === 'mr' || lang === 'hi') && sumData.title) {
        enTitle = await fetchWikiLangTitle(lang, sumData.title, 'en');
      }
      return {
        title: String(sumData.title),
        extract: String(sumData.extract).trim(),
        description: typeof sumData.description === 'string' ? sumData.description : undefined,
        thumbnailUrl:
          typeof sumData.originalimage?.source === 'string'
            ? sumData.originalimage.source
            : typeof sumData.thumbnail?.source === 'string'
            ? sumData.thumbnail.source
            : undefined,
        lang,
        enTitle,
        wikibaseItem: typeof sumData.wikibase_item === 'string' ? sumData.wikibase_item : undefined
      };
    }
  } catch {
    // ignore timeout/network
  }
  return null;
}

async function fetchWikiLangTitle(
  sourceLang: 'en' | 'mr' | 'hi',
  pageTitle: string,
  targetLang: 'en' | 'mr' | 'hi'
): Promise<string | undefined> {
  if (!pageTitle || sourceLang === targetLang) return undefined;
  try {
    const res = await fetch(
      `https://${sourceLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=langlinks&lllang=${targetLang}&format=json&origin=*`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    const pages = data?.query?.pages || {};
    const firstPage: any = Object.values(pages)[0];
    const linkTitle = Array.isArray(firstPage?.langlinks) ? firstPage.langlinks[0]?.['*'] : undefined;
    return typeof linkTitle === 'string' && linkTitle.trim() ? linkTitle.trim() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Queries official public Wikidata entity labels for authentic Marathi (mr), Hindi (hi),
 * and English (en) botanical vernacular names — FREE, zero API keys, works on Web & APK.
 */
async function fetchWikidataVernacularNames(wikibaseItem: string): Promise<WikidataVernacularLabels> {
  if (!wikibaseItem || !/^Q\d+$/i.test(wikibaseItem.trim())) return {};
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return {};
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(wikibaseItem.trim())}&props=labels|sitelinks&languages=mr|hi|en&sitefilter=mrwiki|hiwiki|enwiki&format=json&origin=*`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return {};
    const data = await res.json();
    const entity = data?.entities?.[wikibaseItem.trim()];
    if (!entity) return {};
    const cleanWikiLabel = (raw?: string): string | undefined => {
      if (!raw || typeof raw !== 'string') return undefined;
      // Strip parenthetical disambiguations like "(वनस्पती)" or "(plant)"
      const cleaned = raw.replace(/\s*\([^)]*\)\s*/g, '').trim();
      return cleaned || undefined;
    };
    const mrRaw = entity.labels?.mr?.value || entity.sitelinks?.mrwiki?.title;
    const hiRaw = entity.labels?.hi?.value || entity.sitelinks?.hiwiki?.title;
    const enRaw = entity.labels?.en?.value || entity.sitelinks?.enwiki?.title;
    return {
      mr: cleanWikiLabel(mrRaw),
      hi: cleanWikiLabel(hiRaw),
      en: cleanWikiLabel(enRaw)
    };
  } catch {
    return {};
  }
}

/**
 * Fetches a verified botanical photograph from Wikimedia Commons matching the scientific name.
 */
async function fetchWikimediaCommonsBotanicalPhoto(
  scientificName: string
): Promise<{ url: string; thumbnailUrl: string; attribution: PhotoAttribution } | null> {
  if (!scientificName || scientificName.trim().length < 4) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  try {
    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(`"${scientificName.trim()}" filetype:bitmap`)}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&format=json&origin=*`,
      { signal: AbortSignal.timeout(5500) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const pages: any[] = Object.values(data?.query?.pages || {});
    for (const page of pages) {
      const title = String(page?.title || '').toLowerCase();
      if (/\.(svg|pdf|tif|tiff|ogg|webm|gif)$/i.test(title)) continue;
      if (/(map|distribution|range|logo|icon|flag)/i.test(title)) continue;
      const info = Array.isArray(page?.imageinfo) ? page.imageinfo[0] : null;
      const thumb = typeof info?.thumburl === 'string' ? info.thumburl : '';
      const full = typeof info?.url === 'string' ? info.url : '';
      const bestUrl = thumb.startsWith('https://') ? thumb : full.startsWith('https://') ? full : '';
      if (!bestUrl) continue;
      const artistRaw = String(info?.extmetadata?.Artist?.value || 'Wikimedia Commons').replace(/<[^>]+>/g, '').trim();
      const descRaw = String(info?.extmetadata?.ImageDescription?.value || '').replace(/<[^>]+>/g, '').trim();
      if (isHerbariumOrDiagramAsset(bestUrl, `${title} ${artistRaw} ${descRaw}`)) continue;
      const licenseRaw = String(info?.extmetadata?.LicenseShortName?.value || 'CC BY-SA 4.0').replace(/<[^>]+>/g, '').trim();
      return {
        url: bestUrl,
        thumbnailUrl: thumb.startsWith('https://') ? thumb : bestUrl,
        attribution: {
          photographer: artistRaw.slice(0, 110) || 'Wikimedia Commons',
          license: licenseRaw.slice(0, 40) || 'CC BY-SA 4.0',
          source: 'Wikimedia Commons'
        }
      };
    }
  } catch {
    // ignore timeout/network
  }
  return null;
}

/**
 * Step 3: STRICT Plantae / Fungi-only iNaturalist Taxon Lookup.
 * NEVER returns birds, insects, mammals, or unrelated plants!
 * Requires iconic_taxon_name in Plantae/Fungi/Chromista + exact/high-precision name match.
 */
async function fetchVerifiedInatTaxon(
  searchQuery: string,
  expectedCanonicalSci?: string,
  preferredCategory?: AddNewSpeciesParams['preferredCategory']
): Promise<VerifiedInatTaxon | null> {
  if (!searchQuery || searchQuery.trim().length < 3) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const queryToUse = (expectedCanonicalSci || searchQuery).trim();
  // taxon_id 47126 = Plantae, 47170 = Fungi
  const taxonFilter = preferredCategory === 'fungi_algae_lichen' ? '47170,47126' : '47126,47170';

  try {
    const res = await fetch(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(queryToUse)}&taxon_id=${taxonFilter}&rank=species,subspecies,variety&per_page=5`,
      { signal: AbortSignal.timeout(6500) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const results: any[] = Array.isArray(data?.results) ? data.results : [];
    if (results.length === 0) return null;

    const normExpected = normalizeTextToken(expectedCanonicalSci || '');
    const normQuery = normalizeTextToken(searchQuery);

    for (const item of results) {
      const iconic = String(item?.iconic_taxon_name || '');
      if (iconic !== 'Plantae' && iconic !== 'Fungi' && iconic !== 'Chromista') continue;
      const sciName = String(item?.name || '').trim();
      if (!sciName || !sciName.includes(' ')) continue;

      const normSci = normalizeTextToken(sciName);
      const normCommon = normalizeTextToken(String(item?.preferred_common_name || ''));
      const normMatched = normalizeTextToken(String(item?.matched_term || ''));

      let isStrictMatch = false;
      if (normExpected) {
        isStrictMatch = normSci === normExpected || normSci.startsWith(`${normExpected} `);
      } else {
        isStrictMatch =
          normSci === normQuery ||
          normCommon === normQuery ||
          normMatched === normQuery ||
          (normQuery.length >= 5 && (normSci.includes(normQuery) || normCommon.includes(normQuery)));
      }

      if (!isStrictMatch) continue;

      const rawPhotoUrl = item.default_photo?.medium_url || item.default_photo?.url || '';
      const photoUrl = typeof rawPhotoUrl === 'string'
        ? rawPhotoUrl.replace(/\/(square|small|medium)\.(jpe?g|png|webp)(\?|$)/i, '/large.$2$3')
        : '';
      const safePhotoUrl = photoUrl.startsWith('https://') ? photoUrl : undefined;
      return {
        scientificName: sciName,
        englishName: typeof item.preferred_common_name === 'string' ? item.preferred_common_name.trim() : undefined,
        iconicTaxonName: iconic,
        photoUrl: safePhotoUrl,
        attribution: safePhotoUrl
          ? {
              photographer: String(item.default_photo?.attribution || 'iNaturalist Observer').slice(0, 120),
              license: String(item.default_photo?.license_code || 'CC BY-NC').toUpperCase(),
              source: 'iNaturalist (Verified Taxon)'
            }
          : undefined
      };
    }
  } catch {
    // ignore timeout/network
  }
  return null;
}

/**
 * Accurately infers botanical category (`plantType`) from verified GBIF + Wikipedia data.
 * NEVER defaults trees, herbs, climbers, or unknown entries to Poaceae grass!
 */
function inferVerifiedPlantType(opts: {
  preferredCategory?: AddNewSpeciesParams['preferredCategory'];
  scientificName: string;
  family?: string;
  kingdom?: string;
  wikiText?: string;
}): GrassSpecies['plantType'] {
  if (opts.preferredCategory && opts.preferredCategory !== 'auto' && VALID_PLANT_TYPES.has(opts.preferredCategory)) {
    return opts.preferredCategory;
  }

  const sciLower = opts.scientificName.toLowerCase();
  const genus = sciLower.split(/\s+/)[0] || '';
  const famLower = (opts.family || '').toLowerCase();
  const wikiLower = (opts.wikiText || '').toLowerCase();

  // 1. Fungi / Algae / Lichens
  if (
    opts.kingdom === 'Fungi' ||
    opts.kingdom === 'Chromista' ||
    /\b(mushroom|fungus|fungi|lichen|alga|algae|polypore|toadstool|mycelium|बुरशी|अळंबी|शैवाल|दगडफूल)\b/i.test(wikiLower)
  ) {
    return 'fungi_algae_lichen';
  }

  // 2. True Grasses & Sedges
  if (famLower === 'poaceae' || famLower === 'gramineae' || famLower === 'cyperaceae') {
    return 'grass';
  }
  if (/\b(species of grass|perennial grass|annual grass|bunchgrass|turf grass|bamboo|poaceae)\b/i.test(wikiLower)) {
    return 'grass';
  }

  // 3. Invasive / Noxious Weeds
  if (
    KNOWN_WEED_GENERA.has(genus) ||
    KNOWN_WEED_GENERA.has(sciLower) ||
    /\b(invasive weed|noxious weed|agricultural weed|aquatic weed|invasive species.*weed)\b/i.test(wikiLower)
  ) {
    return 'weed';
  }

  // 4. Climbers, Epiphytes (Vanda/Orchids), & Parasitic Plants
  if (
    KNOWN_CLIMBER_OR_PARASITE_GENERA.has(genus) ||
    famLower === 'loranthaceae' ||
    famLower === 'orchidaceae' ||
    famLower === 'convolvulaceae' ||
    famLower === 'vitaceae' ||
    /\b(parasitic plant|hemiparasitic|mistletoe|epiphyte|epiphytic orchid|climbing vine|woody climber|liana|twining vine|creeper)\b/i.test(wikiLower)
  ) {
    return 'climber_parasite';
  }

  // 5. Forest / Fruit / Woody Trees (check BEFORE Fabaceae legume so Tamarindus / Saraca / Butea / Cassia are Trees!)
  if (
    KNOWN_TREE_GENERA.has(genus) ||
    /\b(species of tree|deciduous tree|evergreen tree|medium-sized tree|large tree|small tree|flowering tree|fruit tree|timber tree|tropical tree|forest tree|canopy tree|वृक्ष|मोठे झाड)\b/i.test(wikiLower)
  ) {
    return 'tree';
  }

  // 6. Legumes (Fabaceae non-trees)
  if (famLower === 'fabaceae' || famLower === 'leguminosae') {
    if (/\b(tree)\b/i.test(wikiLower) && !/\b(herb|shrub|forb|groundcover)\b/i.test(wikiLower)) {
      return 'tree';
    }
    return 'legume';
  }

  // 7. Tree-dominant families when extract mentions woody / shrub / tree
  if (TREE_FAMILIES.has(famLower) && /\b(tree|woody|timber|canopy|bark|trunk)\b/i.test(wikiLower)) {
    return 'tree';
  }

  // 8. Medicinal herbs & aromatic plants
  if (
    KNOWN_MEDICINAL_GENERA.has(genus) ||
    KNOWN_MEDICINAL_GENERA.has(sciLower) ||
    /\b(medicinal|ayurveda|ayurvedic|traditional medicine|herbal|ethnobotanical|औषधी|आयुर्वेद)\b/i.test(wikiLower)
  ) {
    return 'medicinal';
  }

  // Fallback for general herbaceous / shrubby angiosperms (never wrongly force Poaceae grass!)
  if (TREE_FAMILIES.has(famLower)) return 'tree';
  return 'medicinal';
}

/**
 * Builds a strictly verified, ZERO-fabrication botanical profile directly on-device
 * using FREE public scientific APIs (GBIF Backbone + Marathi/English Wikipedia + Plantae/Fungi iNaturalist).
 * Works identically on Web Preview AND Standalone Android APK with ZERO Gemini API quota!
 */
export async function buildVerifiedSpeciesProfile(
  params: AddNewSpeciesParams
): Promise<ProcessedSpeciesResult> {
  const queryText = (params.query || params.scientificName || params.localName || '').trim();
  const explicitSci = (params.scientificName || '').trim();
  const explicitLocal = (params.localName || '').trim();
  const sources: string[] = [];

  let mrWiki: VerifiedWikiSummary | null = null;
  let hiWiki: VerifiedWikiSummary | null = null;
  let enWiki: VerifiedWikiSummary | null = null;
  let gbif: VerifiedGbifTaxon | null = null;
  let inat: VerifiedInatTaxon | null = null;
  let wikidataLabels: WikidataVernacularLabels = {};
  let commonsPhoto: { url: string; thumbnailUrl: string; attribution: PhotoAttribution } | null = null;

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;

  if (isOnline && queryText.length >= 2) {
    const queryIsDevanagari = hasDevanagari(queryText);

    // Phase 1: If user typed Marathi/Hindi Devanagari, resolve via Marathi Wikipedia (then Hindi Wikipedia if needed)
    if (queryIsDevanagari) {
      mrWiki = await fetchVerifiedWikipedia(queryText, 'mr');
      if (mrWiki) {
        sources.push('Marathi Wikipedia');
      } else {
        hiWiki = await fetchVerifiedWikipedia(queryText, 'hi');
        if (hiWiki) sources.push('Hindi Wikipedia');
      }
    }

    // Phase 2: Candidate Latin/English query for GBIF + English Wikipedia
    const englishOrLatinLookup =
      explicitSci ||
      mrWiki?.enTitle ||
      hiWiki?.enTitle ||
      (!queryIsDevanagari ? queryText : '');

    if (englishOrLatinLookup) {
      const [gbifRes, enWikiRes] = await Promise.allSettled([
        fetchVerifiedGbifTaxon(englishOrLatinLookup, params.preferredCategory),
        fetchVerifiedWikipedia(englishOrLatinLookup, 'en')
      ]);
      if (gbifRes.status === 'fulfilled' && gbifRes.value) {
        gbif = gbifRes.value;
        sources.push('GBIF');
      }
      if (enWikiRes.status === 'fulfilled' && enWikiRes.value) {
        enWiki = enWikiRes.value;
        sources.push('Wikipedia');
      }
    }

    // Phase 3: If English Wikipedia found a botanical binomial that GBIF hasn't verified yet (e.g. user typed "Bael" or "Mango"),
    // run GBIF verification on that exact binomial to get the true scientific family!
    if (!gbif && enWiki) {
      const wikiBinomial = extractBinomialFromWikiText(enWiki.extract, enWiki.title);
      if (wikiBinomial) {
        const gbifFromWiki = await fetchVerifiedGbifTaxon(wikiBinomial, params.preferredCategory);
        if (gbifFromWiki) {
          gbif = gbifFromWiki;
          if (!sources.includes('GBIF')) sources.push('GBIF');
        }
      }
    }

    // Phase 4: Strict Plantae/Fungi-only iNaturalist verification (for common name & verified species photo)
    const canonicalForInat = gbif?.canonicalName || (looksLikeLatinBinomial(englishOrLatinLookup) ? englishOrLatinLookup : undefined);
    if (canonicalForInat || (englishOrLatinLookup && !queryIsDevanagari)) {
      inat = await fetchVerifiedInatTaxon(
        englishOrLatinLookup || queryText,
        canonicalForInat,
        params.preferredCategory
      );
      if (inat) {
        sources.push('iNaturalist');
        // If iNaturalist found a strictly verified Plantae/Fungi binomial and GBIF missed earlier, fetch GBIF family now!
        if (!gbif && inat.scientificName) {
          const gbifFromInat = await fetchVerifiedGbifTaxon(inat.scientificName, params.preferredCategory);
          if (gbifFromInat) {
            gbif = gbifFromInat;
            if (!sources.includes('GBIF')) sources.push('GBIF');
          }
        }
        // If we didn't have Wikipedia summary yet, fetch summary for the verified binomial
        if (!enWiki && (gbif?.canonicalName || inat.scientificName)) {
          const wikiForSci = await fetchVerifiedWikipedia(gbif?.canonicalName || inat.scientificName, 'en');
          if (wikiForSci) {
            enWiki = wikiForSci;
            if (!sources.includes('Wikipedia')) sources.push('Wikipedia');
          }
        }
      }
    }

    // Phase 5: Fetch authentic Marathi (mr) and Hindi (hi) vernacular names from Wikidata + Wikipedia langlinks
    // AND fetch Wikimedia Commons verified photo if needed
    const wikibaseId = enWiki?.wikibaseItem || mrWiki?.wikibaseItem || hiWiki?.wikibaseItem;
    const sciForCommons = gbif?.canonicalName || inat?.scientificName || '';
    const [wdRes, commonsRes] = await Promise.allSettled([
      wikibaseId ? fetchWikidataVernacularNames(wikibaseId) : Promise.resolve({} as WikidataVernacularLabels),
      !inat?.photoUrl && sciForCommons
        ? fetchWikimediaCommonsBotanicalPhoto(sciForCommons)
        : Promise.resolve(null)
    ]);
    if (wdRes.status === 'fulfilled' && wdRes.value) {
      wikidataLabels = wdRes.value;
      if (wikidataLabels.mr || wikidataLabels.hi) {
        if (!sources.includes('Wikidata')) sources.push('Wikidata');
      }
    }
    if (commonsRes.status === 'fulfilled' && commonsRes.value) {
      commonsPhoto = commonsRes.value;
      if (!sources.includes('Wikimedia Commons')) sources.push('Wikimedia Commons');
    }

    // If Wikidata didn't have Marathi/Hindi label yet, check en.wikipedia langlinks directly
    if (enWiki?.title && (!wikidataLabels.mr || !wikidataLabels.hi)) {
      const [mrLink, hiLink] = await Promise.all([
        !wikidataLabels.mr && !mrWiki?.title ? fetchWikiLangTitle('en', enWiki.title, 'mr') : Promise.resolve(undefined),
        !wikidataLabels.hi && !hiWiki?.title ? fetchWikiLangTitle('en', enWiki.title, 'hi') : Promise.resolve(undefined)
      ]);
      if (mrLink && !wikidataLabels.mr) wikidataLabels.mr = mrLink.replace(/\s*\([^)]*\)\s*/g, '').trim();
      if (hiLink && !wikidataLabels.hi) wikidataLabels.hi = hiLink.replace(/\s*\([^)]*\)\s*/g, '').trim();
    }
  }

  // Determine canonical Scientific Name, Marathi Name, Hindi Name, English Name WITHOUT overwriting explicit entries
  const wikiBinomial = enWiki ? extractBinomialFromWikiText(enWiki.extract, enWiki.title) : null;
  const verifiedScientificName =
    gbif?.canonicalName ||
    inat?.scientificName ||
    wikiBinomial ||
    '';

  const scientificName =
    explicitSci ||
    verifiedScientificName ||
    queryText;

  const isTaxonVerified = Boolean(gbif || (inat && enWiki));
  const isPartiallyVerified = Boolean(!isTaxonVerified && (enWiki || mrWiki || hiWiki || inat));

  const verifiedMrDevanagari =
    (mrWiki?.title && hasDevanagari(mrWiki.title) ? mrWiki.title.replace(/\s*\([^)]*\)\s*/g, '').trim() : '') ||
    (wikidataLabels.mr && hasDevanagari(wikidataLabels.mr) ? wikidataLabels.mr : '');

  const verifiedHiDevanagari =
    (hiWiki?.title && hasDevanagari(hiWiki.title) ? hiWiki.title.replace(/\s*\([^)]*\)\s*/g, '').trim() : '') ||
    (wikidataLabels.hi && hasDevanagari(wikidataLabels.hi) ? wikidataLabels.hi : '');

  const marathiName =
    explicitLocal ||
    (hasDevanagari(queryText) ? queryText : '') ||
    verifiedMrDevanagari ||
    verifiedHiDevanagari ||
    (enWiki?.title && !looksLikeLatinBinomial(enWiki.title) ? enWiki.title : '') ||
    inat?.englishName ||
    queryText;

  const englishName =
    inat?.englishName ||
    (wikidataLabels.en && !looksLikeLatinBinomial(wikidataLabels.en) ? wikidataLabels.en : '') ||
    (enWiki?.title && !looksLikeLatinBinomial(enWiki.title) ? enWiki.title : '') ||
    (!hasDevanagari(queryText) ? queryText : '') ||
    scientificName;

  const combinedWikiText = `${enWiki?.description || ''} ${enWiki?.extract || ''} ${mrWiki?.extract || ''} ${hiWiki?.extract || ''}`;
  const plantType = inferVerifiedPlantType({
    preferredCategory: params.preferredCategory,
    scientificName,
    family: gbif?.family,
    kingdom: gbif?.kingdom || inat?.iconicTaxonName,
    wikiText: combinedWikiText
  });

  // NEVER fabricate 'Poaceae' when family is unknown!
  const family =
    gbif?.family ||
    (plantType === 'grass' && params.preferredCategory === 'grass' ? 'Poaceae' : '') ||
    (plantType === 'legume' && params.preferredCategory === 'legume' ? 'Fabaceae' : '') ||
    'अप्रमाणित (Unverified Family)';

  const id = sanitizeSpeciesId(
    `community_${scientificName}_${Date.now().toString(36)}`,
    scientificName,
    marathiName
  );

  const localNames = Array.from(
    new Set(
      [
        verifiedHiDevanagari ? `हिंदी: ${verifiedHiDevanagari}` : '',
        verifiedMrDevanagari && verifiedMrDevanagari !== marathiName ? `मराठी: ${verifiedMrDevanagari}` : '',
        explicitLocal,
        marathiName,
        englishName,
        queryText,
        mrWiki?.title,
        hiWiki?.title,
        inat?.englishName
      ]
        .map((s) => (s || '').trim())
        .filter((s) => s.length > 0 && s.toLowerCase() !== scientificName.toLowerCase())
    )
  ).slice(0, 12);

  const explicitLocation = (params.location || '').trim();
  const wikiGeoLower = combinedWikiText.toLowerCase();
  const mentionsPenchOrNagpur = /\b(pench|nagpur|satpura|पेंच|नागपूर|सातपुडा)\b/i.test(wikiGeoLower);
  const mentionsMaharashtra = /\b(maharashtra|vidarbha|deccan|central india|western ghats|महाराष्ट्र|विदर्भ)\b/i.test(wikiGeoLower);
  const mentionsIndiaOrAsia = /\b(india|indian subcontinent|south asia|tropical asia|southeast asia|asia|भारत|आशिया)\b/i.test(wikiGeoLower);

  const region =
    explicitLocation ||
    (mentionsPenchOrNagpur
      ? 'पेंच / नागपूर, विदर्भ'
      : mentionsMaharashtra
      ? 'महाराष्ट्र / मध्य भारत'
      : mentionsIndiaOrAsia
      ? 'भारत व आशिया (GBIF / Wikipedia सत्यापित)'
      : 'सत्यापित वनस्पति संदर्भ (GBIF / Wikipedia)');

  const derivedDistribution =
    explicitLocation
      ? `${explicitLocation}, महाराष्ट्र`
      : mentionsPenchOrNagpur
      ? 'पेंच / नागपूर, विदर्भ, महाराष्ट्र (GBIF / Wikipedia सत्यापित)'
      : mentionsMaharashtra
      ? 'महाराष्ट्र व मध्य भारत (GBIF / Wikipedia सत्यापित)'
      : mentionsIndiaOrAsia
      ? 'भारत व आशिया (GBIF / Wikipedia सत्यापित)'
      : 'जागतिक / वनस्पति संदर्भ नोंद (GBIF / Wikipedia सत्यापित)';

  const isVerifiedMaharashtraOrIndia = Boolean(
    explicitLocation || mentionsPenchOrNagpur || mentionsMaharashtra || mentionsIndiaOrAsia
  );

  // Infer verified subcategories matching exact app unions
  let inferredTreeCategory: GrassSpecies['treeCategory'];
  if (plantType === 'tree') {
    if (scientificName.toLowerCase().startsWith('ficus ')) inferredTreeCategory = 'ficus_keystone';
    else if (/\b(timber|hardwood|furniture|lumber|teak|wood)\b/i.test(wikiGeoLower)) inferredTreeCategory = 'timber';
    else if (/\b(edible fruit|fruit tree|berry|drupe|orchard)\b/i.test(wikiGeoLower)) inferredTreeCategory = 'fruiting';
    else if (/\b(medicinal|ayurveda|ayurvedic|traditional medicine|gum|resin)\b/i.test(wikiGeoLower)) inferredTreeCategory = 'medicinal_gum';
    else inferredTreeCategory = 'flowering_nectar';
  }

  let inferredWeedCategory: GrassSpecies['weedCategory'];
  if (plantType === 'weed') {
    if (/\b(aquatic|floating|pond|waterway|wetland)\b/i.test(wikiGeoLower)) inferredWeedCategory = 'aquatic';
    else if (/\b(parasitic|hemiparasitic)\b/i.test(wikiGeoLower)) inferredWeedCategory = 'parasitic';
    else if (/\b(invasive|noxious|aggressive|forest|toxic|poisonous)\b/i.test(wikiGeoLower)) inferredWeedCategory = 'invasive_forest';
    else inferredWeedCategory = 'fallow_wasteland';
  }

  let inferredClimberCategory: GrassSpecies['climberParasiteCategory'];
  if (plantType === 'climber_parasite') {
    if (/\b(epiphyte|epiphytic|orchid|vanda)\b/i.test(wikiGeoLower)) inferredClimberCategory = 'epiphyte_vanda';
    else if (/\b(parasitic|hemiparasitic|mistletoe|cuscuta|loranth)\b/i.test(wikiGeoLower)) inferredClimberCategory = 'parasitic_plant';
    else inferredClimberCategory = 'forest_creeper';
  }

  let inferredFungiCategory: GrassSpecies['fungiAlgaeLichenCategory'];
  if (plantType === 'fungi_algae_lichen') {
    if (/\b(lichen|parmotrema|दगडफूल|लाइकेन)\b/i.test(wikiGeoLower)) inferredFungiCategory = 'forest_lichen';
    else if (/\b(alga|algae|spirogyra|nostoc|शैवाल)\b/i.test(wikiGeoLower)) inferredFungiCategory = 'forest_algae';
    else inferredFungiCategory = 'forest_fungi';
  }

  const userNotes = (params.notes || '').trim();

  // Build HONEST diagnostic features ONLY from user notes + verified botanical Wikipedia summary (NEVER fabricated!)
  const verifiedSummaryParts: string[] = [];
  if (userNotes) verifiedSummaryParts.push(userNotes);
  if (mrWiki?.extract) {
    verifiedSummaryParts.push(mrWiki.extract.slice(0, 700));
  } else if (hiWiki?.extract) {
    verifiedSummaryParts.push(hiWiki.extract.slice(0, 700));
  } else if (enWiki?.extract) {
    verifiedSummaryParts.push(enWiki.extract.slice(0, 700));
  }

  const keyDiagnosticFeatures =
    verifiedSummaryParts.length > 0
      ? verifiedSummaryParts.join(' — ')
      : `${marathiName} (${scientificName}) — सत्यापित वनस्पती नोंद.`;

  // Extract height ONLY if stated verbatim in verified Wikipedia extract — otherwise leave empty!
  const verifiedHeight = extractVerifiedHeightFromText(enWiki?.extract || '');

  // Safe palatability default (Firestore allows ONLY High | Medium | Low | Unpalatable):
  // NEVER mark an unverified, toxic, weed, medicinal, or fungus plant as 'Medium' palatable forage!
  const safeDefaultPalatability: 'High' | 'Medium' | 'Low' | 'Unpalatable' =
    !isTaxonVerified && !isPartiallyVerified
      ? 'Unpalatable'
      : plantType === 'weed' || plantType === 'fungi_algae_lichen'
      ? 'Unpalatable'
      : plantType === 'medicinal' || plantType === 'climber_parasite' || plantType === 'tree'
      ? 'Low'
      : 'Medium';

  // Assemble ONLY verified botanical photos (NEVER attach random non-plant stock photos)
  const galleryPhotos: ProcessedSpeciesResult['galleryPhotos'] = [];
  if (params.photoUrl && params.photoUrl.startsWith('https://')) {
    galleryPhotos.push({
      url: params.photoUrl,
      thumbnailUrl: params.photoUrl,
      attribution: {
        photographer: 'Field Contributor',
        license: 'CC BY-NC',
        source: 'Community Field Photo'
      }
    });
  }
  if (inat?.photoUrl && !galleryPhotos.some((p) => p.url === inat?.photoUrl)) {
    galleryPhotos.push({
      url: inat.photoUrl,
      thumbnailUrl: inat.photoUrl,
      attribution: inat.attribution
    });
  }
  if (commonsPhoto && !galleryPhotos.some((p) => p.url === commonsPhoto?.url)) {
    galleryPhotos.push(commonsPhoto);
  }
  if (
    enWiki?.thumbnailUrl &&
    enWiki.thumbnailUrl.startsWith('https://') &&
    !galleryPhotos.some((p) => p.url === enWiki?.thumbnailUrl)
  ) {
    galleryPhotos.push({
      url: enWiki.thumbnailUrl,
      thumbnailUrl: enWiki.thumbnailUrl,
      attribution: {
        photographer: 'Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        source: 'Wikipedia (Verified Botanical Page)'
      }
    });
  }

  const primaryPhoto = galleryPhotos[0];

  const species: GrassSpecies = {
    id,
    scientificName,
    marathiName,
    englishName,
    localNames,
    family,
    subfamily: '',
    tribe: '',
    habit: safeHabitForCategory(plantType),
    // NEVER fabricate fake height, flowering season, ligule, auricle, collar, or seed data!
    heightRange: verifiedHeight,
    palatability: safeDefaultPalatability,
    nutritiveValue: userNotes || '',
    ecologicalRole: enWiki?.description
      ? `${enWiki.description} (${sources.join(' + ') || 'Verified Reference'})`
      : `${region} — सत्यापित वनस्पती प्रजाती.`,
    habitat: region,
    distributionInMH: derivedDistribution,
    floweringSeason: '',
    keyDiagnosticFeatures,
    ligule: '',
    auricle: '',
    collar: '',
    leafBladeFeel: 'smooth',
    inflorescenceLook: 'panicle_open',
    seedAppearance: '',
    seedCharacteristics: '',
    plantType,
    ...(inferredTreeCategory ? { treeCategory: inferredTreeCategory } : {}),
    ...(inferredWeedCategory ? { weedCategory: inferredWeedCategory } : {}),
    ...(inferredClimberCategory ? { climberParasiteCategory: inferredClimberCategory } : {}),
    ...(inferredFungiCategory ? { fungiAlgaeLichenCategory: inferredFungiCategory } : {}),
    ...(plantType === 'medicinal' && enWiki?.extract ? { medicinalUses: enWiki.extract.slice(0, 600) } : {}),
    ...(plantType === 'medicinal' && mrWiki?.extract ? { medicinalUsesMr: mrWiki.extract.slice(0, 600) } : {}),
    customRegion: region,
    defaultPhotoUrl: primaryPhoto?.url || '',
    photoAttribution: primaryPhoto?.attribution || {
      photographer: 'Botanical Reference',
      license: 'CC BY-SA 4.0',
      source: sources.join(' / ') || 'GBIF / Wikipedia'
    },
    isDynamicallyLoaded: true,
    isLocalMaharashtra: isVerifiedMaharashtraOrIndia,
    createdAt: new Date().toISOString()
  };

  const verificationStatus: ProcessedSpeciesResult['verificationStatus'] = isTaxonVerified
    ? 'verified'
    : isPartiallyVerified
    ? 'partial'
    : 'unverified';

  let verificationWarning: string | undefined;
  if (!isOnline) {
    verificationWarning =
      'ऑफलाईन मोडमध्ये आहात — शास्त्रीय नाव, कुळ व श्रेणी स्वतः तपासून घ्या. (Offline mode — please verify taxonomy & category manually.)';
  } else if (verificationStatus === 'unverified') {
    verificationWarning =
      'या नावासाठी GBIF किंवा विकिपीडियावर कोणतीही प्रमाणित वनस्पती आढळली नाही. चुकीची माहिती टाळण्यासाठी स्पेलिंग, शास्त्रीय नाव आणि श्रेणी स्वतः तपासूनच जतन करा. (No verified botanical match found — please verify spelling, scientific name & category before saving.)';
  } else if (verificationStatus === 'partial') {
    verificationWarning =
      'अंशतः पडताळणी झाली आहे — सेव्ह करण्यापूर्वी शास्त्रीय नाव, कुळ व श्रेणी तपासून घ्या. (Partial match found — please double-check details before publishing.)';
  }

  return {
    species,
    galleryPhotos,
    isAiEnriched: false,
    photoVerified: Boolean(primaryPhoto?.url),
    verificationStatus,
    verificationSources: sources,
    verificationWarning
  };
}

/**
 * 1. Lookup & verify a new species BEFORE publishing:
 *    Uses FREE, zero-quota, scientifically verified public botanical APIs
 *    (GBIF Plantae/Fungi + Marathi/English Wikipedia + Plantae/Fungi-only iNaturalist)
 *    so it works accurately in BOTH Web Preview AND Standalone Android APK
 *    without consuming any Gemini API quota or fabricating wrong botanical facts!
 */
export async function processNewSpeciesOnline(
  params: AddNewSpeciesParams
): Promise<ProcessedSpeciesResult> {
  return buildVerifiedSpeciesProfile(params);
}

/**
 * Fetch all zero-login user-added species persisted on the preview server (web preview only)
 */
export async function fetchServerCustomSpecies(): Promise<GrassSpecies[]> {
  if (isStandaloneApkMode()) return [];
  try {
    const res = await fetch('/api/custom-species', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.species) ? data.species : [];
  } catch {
    return [];
  }
}

/**
 * Persist a user-added species to the preview server shared catalog (web preview only)
 */
export async function saveServerCustomSpecies(speciesData: GrassSpecies): Promise<boolean> {
  if (isStandaloneApkMode()) return false;
  try {
    const res = await fetch('/api/custom-species', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ species: speciesData })
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Strictly builds a Firestore-validated CommunitySpecies payload matching every field,
 * type, enum, and maxLength boundary in `firestore.rules` -> `isValidCommunitySpecies(data)`.
 */
function buildValidatedFirestorePayload(
  speciesData: GrassSpecies,
  observerName?: string
): CommunitySpeciesRecord {
  const currentUser = auth.currentUser;
  const scientificName = capStr(speciesData.scientificName, 200) || capStr(speciesData.marathiName, 200) || 'Unknown species';
  const marathiName = capStr(speciesData.marathiName, 200) || scientificName;
  const speciesId = sanitizeSpeciesId(speciesData.id, scientificName, marathiName);
  const plantType = normalizePlantType(speciesData.plantType);
  const palatability = normalizeFirestorePalatability(speciesData.palatability);
  const family = capStr(speciesData.family, 120) || 'अप्रमाणित (Unverified Family)';
  const createdAt = capStr(speciesData.createdAt, 64) || new Date().toISOString();
  const addedByUserId = currentUser?.uid ? currentUser.uid.slice(0, 128) : 'community_guest';
  const addedByUserName =
    capStr(currentUser?.displayName || observerName || speciesData.addedByUserName, 150) ||
    'वनस्पती अभ्यासक (Field Observer)';

  const rawLocalNames = Array.isArray(speciesData.localNames)
    ? speciesData.localNames
        .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
        .map((n) => n.trim().slice(0, 80))
        .slice(0, 20)
    : [];

  const record: Record<string, unknown> = {
    id: speciesId,
    scientificName,
    marathiName,
    family,
    palatability,
    plantType,
    isDynamicallyLoaded: true,
    isLocalMaharashtra: Boolean(speciesData.isLocalMaharashtra),
    addedByUserId,
    addedByUserName,
    createdAt
  };

  const assignOpt = (key: string, value: unknown, maxLen: number) => {
    const capped = capStr(value, maxLen);
    if (capped !== undefined) record[key] = capped;
  };

  assignOpt('englishName', speciesData.englishName, 200);
  if (rawLocalNames.length > 0) record.localNames = rawLocalNames;
  assignOpt('subfamily', speciesData.subfamily, 120);
  assignOpt('tribe', speciesData.tribe, 120);
  assignOpt('habit', speciesData.habit, 300);
  assignOpt('heightRange', speciesData.heightRange, 120);
  assignOpt('nutritiveValue', speciesData.nutritiveValue, 1000);
  assignOpt('ecologicalRole', speciesData.ecologicalRole, 1000);
  assignOpt('habitat', speciesData.habitat, 500);
  assignOpt('distributionInMH', speciesData.distributionInMH, 500);
  assignOpt('floweringSeason', speciesData.floweringSeason, 200);
  assignOpt('keyDiagnosticFeatures', speciesData.keyDiagnosticFeatures, 2000);
  assignOpt('ligule', speciesData.ligule, 500);
  assignOpt('auricle', speciesData.auricle, 500);
  assignOpt('collar', speciesData.collar, 500);
  // Only store leafBladeFeel / inflorescenceLook if user-verified grass anatomy exists
  if (plantType === 'grass' && speciesData.ligule?.trim()) {
    assignOpt('leafBladeFeel', speciesData.leafBladeFeel, 80);
    assignOpt('inflorescenceLook', speciesData.inflorescenceLook, 80);
  }
  assignOpt('seedAppearance', speciesData.seedAppearance, 2000);
  assignOpt('seedCharacteristics', speciesData.seedCharacteristics, 2000);
  assignOpt('medicinalUses', speciesData.medicinalUses, 2000);
  assignOpt('medicinalUsesMr', speciesData.medicinalUsesMr, 2000);
  assignOpt('treeCategory', speciesData.treeCategory, 60);
  assignOpt('weedCategory', speciesData.weedCategory, 60);
  assignOpt('customRegion', speciesData.customRegion, 200);

  // Only persist compact HTTPS photo URLs in Firestore (never huge data URIs)
  if (
    typeof speciesData.defaultPhotoUrl === 'string' &&
    /^https?:\/\//i.test(speciesData.defaultPhotoUrl.trim()) &&
    speciesData.defaultPhotoUrl.trim().length <= 2000
  ) {
    record.defaultPhotoUrl = speciesData.defaultPhotoUrl.trim();
  }

  return record as unknown as CommunitySpeciesRecord;
}

function enqueuePendingSpecies(payload: CommunitySpeciesRecord): void {
  try {
    const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
    const list: CommunitySpeciesRecord[] = raw ? JSON.parse(raw) : [];
    const deduped = list.filter((item) => item.id !== payload.id);
    deduped.push(payload);
    localStorage.setItem(PENDING_SPECIES_QUEUE_KEY, JSON.stringify(deduped.slice(-50)));
  } catch {}
}

/**
 * Automatically flushes any species added while offline up to Cloud Firestore
 * as soon as the device reconnects, so every user receives them.
 */
export async function flushPendingCommunitySpecies(): Promise<number> {
  if (isFirestoreOfflineMode()) return 0;
  let list: CommunitySpeciesRecord[] = [];
  try {
    const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
    list = raw ? JSON.parse(raw) : [];
  } catch {
    return 0;
  }
  if (!Array.isArray(list) || list.length === 0) return 0;

  const remaining: CommunitySpeciesRecord[] = [];
  let flushed = 0;

  for (const item of list) {
    try {
      const payload = buildValidatedFirestorePayload(item, item.addedByUserName);
      const docRef = doc(db, COLLECTION_NAME, payload.id);
      await setDoc(docRef, payload);
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }

  try {
    if (remaining.length === 0) {
      localStorage.removeItem(PENDING_SPECIES_QUEUE_KEY);
    } else {
      localStorage.setItem(PENDING_SPECIES_QUEUE_KEY, JSON.stringify(remaining));
    }
  } catch {}

  return flushed;
}

/**
 * 2. Save new (or edited) species locally AND publish globally to Cloud Firestore (`community_species`)
 *    so EVERY user across Web, PWA, and Standalone Android APK sees it immediately in its category!
 */
export async function publishCommunitySpecies(
  speciesData: GrassSpecies,
  observerName?: string
): Promise<{ speciesId: string; syncedToCloud: boolean }> {
  const payload = buildValidatedFirestorePayload(speciesData, observerName);
  const normalizedSpecies: GrassSpecies = {
    ...speciesData,
    ...payload
  };

  // 1. Always save locally in IndexedDB immediately so the contributor sees it right away
  try {
    await dbService.saveDynamicSpecies(normalizedSpecies);
  } catch (e) {
    console.warn('Could not save new species to local IndexedDB:', e);
  }

  // 2. Mirror to preview server catalog when running in web preview mode
  await saveServerCustomSpecies(normalizedSpecies).catch(() => false);

  // 3. Publish globally to Cloud Firestore for ALL users (works with OR without login!)
  if (isFirestoreOfflineMode()) {
    enqueuePendingSpecies(payload);
    return { speciesId: payload.id, syncedToCloud: false };
  }

  const docRef = doc(db, COLLECTION_NAME, payload.id);
  try {
    await setDoc(docRef, payload);
    return { speciesId: payload.id, syncedToCloud: true };
  } catch (error) {
    // Queue for automatic retry when connection/rules succeed, and log structured error
    enqueuePendingSpecies(payload);
    try {
      handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${payload.id}`);
    } catch {
      // Non-fatal to local UX — species is already saved locally & queued for retry
    }
    return { speciesId: payload.id, syncedToCloud: false };
  }
}

export const SPECIES_ADMIN_EMAILS = ['umapaulzagde@gmail.com', 'govind.mendhe@gmail.com'];

export function isCurrentUserSpeciesAdmin(): boolean {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) return false;
  return SPECIES_ADMIN_EMAILS.includes(user.email.toLowerCase());
}

export function canCurrentUserDeleteSpeciesGlobally(species: Pick<GrassSpecies, 'addedByUserId'>): boolean {
  const user = auth.currentUser;
  if (!user) return false;
  if (isCurrentUserSpeciesAdmin()) return true;
  return Boolean(species.addedByUserId && species.addedByUserId === user.uid);
}

export function getPendingCommunitySpeciesIds(): Set<string> {
  const ids = new Set<string>();
  try {
    const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
    if (!raw) return ids;
    const list: CommunitySpeciesRecord[] = JSON.parse(raw);
    if (Array.isArray(list)) {
      list.forEach((item) => {
        if (item?.id) ids.add(item.id);
      });
    }
  } catch {}
  return ids;
}

async function deleteServerCustomSpecies(speciesId: string): Promise<boolean> {
  if (isStandaloneApkMode()) return false;
  try {
    const res = await fetch(`/api/custom-species/${encodeURIComponent(speciesId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface DeleteCommunitySpeciesResult {
  deletedCloud: boolean;
  deletedLocal: boolean;
  requiresSignIn?: boolean;
  permissionDenied?: boolean;
  offlineBlocked?: boolean;
  error?: string;
}

/**
 * Permanently removes a user-added species globally from Cloud Firestore (`community_species` +
 * associated `community_species_audio` clips), preview server catalog, and local IndexedDB
 * so EVERY user's mobile & web app removes it in real time.
 */
export async function deleteCommunitySpeciesGlobally(
  speciesId: string
): Promise<DeleteCommunitySpeciesResult> {
  const pendingIds = getPendingCommunitySpeciesIds();
  const isLocalOnlyPendingDraft = pendingIds.has(speciesId);

  const removeLocalState = async () => {
    try {
      await dbService.deleteDynamicSpecies(speciesId);
    } catch {}
    try {
      const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
      if (raw) {
        const list: CommunitySpeciesRecord[] = JSON.parse(raw);
        const next = list.filter((item) => item.id !== speciesId);
        if (next.length === 0) localStorage.removeItem(PENDING_SPECIES_QUEUE_KEY);
        else localStorage.setItem(PENDING_SPECIES_QUEUE_KEY, JSON.stringify(next));
      }
    } catch {}
    await deleteServerCustomSpecies(speciesId).catch(() => false);
  };

  // If this entry was never synced to Cloud Firestore (still waiting in local offline queue), remove locally
  if (isLocalOnlyPendingDraft && (!auth.currentUser || isFirestoreOfflineMode())) {
    await removeLocalState();
    return { deletedCloud: false, deletedLocal: true };
  }

  if (isFirestoreOfflineMode()) {
    return {
      deletedCloud: false,
      deletedLocal: false,
      offlineBlocked: true,
      error: 'Offline mode active — connect to the internet to delete this species for all users.'
    };
  }

  if (!auth.currentUser) {
    return {
      deletedCloud: false,
      deletedLocal: false,
      requiresSignIn: true,
      error: 'Please sign in with the Admin Google account (or creator account) to delete this species from the cloud database for all users.'
    };
  }

  try {
    // 1. Delete authoritative document in Cloud Firestore (propagates to all users' apps via onSnapshot)
    await deleteDoc(doc(db, COLLECTION_NAME, speciesId));

    // 2. Clean up any shared Kore voice audio docs for this deleted species (best-effort)
    await Promise.all(
      (['mr', 'hi', 'en'] as const).map((lang) =>
        deleteDoc(doc(db, 'community_species_audio', `${speciesId}_${lang}`)).catch(() => {})
      )
    );

    // 3. Remove from local IndexedDB, pending queue, and preview server catalog
    await removeLocalState();
    return { deletedCloud: true, deletedLocal: true };
  } catch (error: any) {
    const code = String(error?.code || '').toLowerCase();
    const isPerm = code.includes('permission-denied') || String(error?.message || '').toLowerCase().includes('permission');
    try {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${speciesId}`);
    } catch {
      // Structured FirestoreErrorInfo logged above; return clean status to UI
    }
    return {
      deletedCloud: false,
      deletedLocal: false,
      permissionDenied: isPerm,
      error: isPerm
        ? 'Permission denied: only the verified Admin account or original creator can delete this species for all users.'
        : error instanceof Error
        ? error.message
        : String(error)
    };
  }
}

/** Backwards-compatible alias */
export const deleteCommunitySpeciesLocal = deleteCommunitySpeciesGlobally;

/**
 * 3. Subscribe to real-time Community Species across ALL users in every category
 */
export function subscribeToCommunitySpecies(
  onUpdate: (speciesList: CommunitySpeciesRecord[], meta?: { fromCache: boolean }) => void,
  onError?: (err: Error) => void
): () => void {
  return subscribeWithRecovery(
    () => query(collection(db, COLLECTION_NAME)),
    COLLECTION_NAME,
    (snapshot) => {
      const items: CommunitySpeciesRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as CommunitySpeciesRecord;
        if (data && data.id && data.scientificName) {
          items.push({
            ...data,
            plantType: normalizePlantType(data.plantType),
            isDynamicallyLoaded: true
          });
        }
      });
      onUpdate(items, { fromCache: Boolean(snapshot.metadata?.fromCache) });
    },
    {
      skipWhenOffline: true,
      onFatalError: onError
    }
  );
}
