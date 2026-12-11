import MiniSearch, { SearchResult } from 'minisearch';
import { GrassSpecies, Language } from '../types';
import { PlantTypeFilterType } from '../components/SpeciesList';
import { MedicinalSubCategory } from '../utils/medicinalSubGroup';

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

export type AppFeatureAction =
  | { type: 'category'; category: PlantTypeFilterType; medicinalSub?: MedicinalSubCategory | 'all'; onlyFavs?: boolean; openCalendar?: boolean; monthId?: number | null }
  | { type: 'identify'; subTab: 'toughKey' | 'regional' | 'parts' | 'glossary' }
  | { type: 'translator' }
  | { type: 'settings' }
  | { type: 'about' }
  | { type: 'offline_download' }
  | { type: 'quiz' };

export interface AppFeatureSearchHit {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  iconKey:
    | 'grass'
    | 'tree'
    | 'medicinal'
    | 'legume'
    | 'weed'
    | 'climber'
    | 'fungi'
    | 'identify'
    | 'regional'
    | 'parts'
    | 'glossary'
    | 'calendar'
    | 'translator'
    | 'favorites'
    | 'quiz'
    | 'offline'
    | 'settings'
    | 'about';
  action: AppFeatureAction;
  score: number;
}

const INDEX_STORAGE_KEY = 'pench_minisearch_species_index_v3';
const INDEX_SIG_STORAGE_KEY = 'pench_minisearch_species_sig_v3';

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
  marathiName: 4.8,
  englishName: 4.3,
  scientificName: 4.6,
  localNames: 3.6,
  taxonomy: 2.3,
  plantType: 1.7,
  medicinalInfo: 1.9,
  habitatAndRegion: 1.5,
  fieldTraits: 1.2
};

/**
 * Bilingual/Trilingual botanical & field-guide synonym expansions so offline search
 * understands Marathi, Hindi, English, and Romanized local terms interchangeably.
 */
const QUERY_SYNONYM_MAP: Record<string, string[]> = {
  // Categories & botanical groups
  grass: ['गवत', 'घास', 'poaceae', 'gavat'],
  gavat: ['grass', 'गवत', 'poaceae'],
  'गवत': ['grass', 'poaceae'],
  'घास': ['grass', 'गवत', 'poaceae'],
  tree: ['वनवृक्ष', 'वृक्ष', 'झाड', 'पेड़'],
  vruksha: ['tree', 'वनवृक्ष', 'वृक्ष'],
  jhad: ['tree', 'झाड', 'वृक्ष'],
  'वृक्ष': ['tree', 'वनवृक्ष'],
  'झाड': ['tree', 'वनवृक्ष'],
  'पेड़': ['tree', 'वनवृक्ष'],
  medicinal: ['वनौषधी', 'औषधी', 'औषधीय', 'ayurveda', 'herb'],
  aushadhi: ['medicinal', 'औषधी', 'वनौषधी'],
  ayurveda: ['medicinal', 'औषधी', 'आयुर्वेद'],
  'औषधी': ['medicinal', 'वनौषधी'],
  'वनौषधी': ['medicinal', 'औषधी'],
  'जड़ी': ['medicinal', 'herb', 'औषधी'],
  legume: ['शेंगवर्गीय', 'fabaceae', 'nitrogen'],
  sheng: ['legume', 'शेंगवर्गीय', 'fabaceae'],
  'शेंग': ['legume', 'शेंगवर्गीय'],
  weed: ['तण', 'खरपतवार', 'invasive', 'noxious'],
  tan: ['weed', 'तण', 'invasive'],
  'तण': ['weed', 'invasive'],
  'खरपतवार': ['weed', 'तण', 'invasive'],
  climber: ['वेल', 'वेलवर्गीय', 'creeper', 'vine', 'liana', 'climber_parasite'],
  creeper: ['climber', 'वेल', 'vine'],
  vine: ['climber', 'वेल', 'creeper'],
  parasite: ['बांडगुळ', 'परजीवी', 'loranthaceae', 'cuscuta', 'dendrophthoe'],
  epiphyte: ['रानवांदा', 'vanda', 'orchid', 'orchidaceae'],
  orchid: ['vanda', 'रानवांदा', 'epiphyte', 'orchidaceae'],
  vanda: ['रानवांदा', 'orchid', 'epiphyte'],
  bandgul: ['बांडगुळ', 'parasite', 'dendrophthoe'],
  vel: ['वेल', 'climber', 'creeper'],
  'वेल': ['climber', 'creeper', 'vine'],
  'बांडगुळ': ['parasite', 'dendrophthoe', 'mistletoe'],
  'रानवांदा': ['vanda', 'orchid', 'epiphyte'],
  fungi: ['बुरशी', 'अळंबी', 'mushroom', 'fungus'],
  fungus: ['fungi', 'बुरशी', 'अळंबी', 'mushroom'],
  mushroom: ['अळंबी', 'मशरूम', 'termitomyces', 'fungi'],
  alambi: ['अळंबी', 'mushroom', 'termitomyces'],
  lichen: ['दगडफूल', 'parmotrema', 'लाइकेन'],
  dagadphool: ['दगडफूल', 'lichen', 'parmotrema'],
  algae: ['शैवाल', 'spirogyra', 'nostoc'],
  shaival: ['शैवाल', 'algae'],
  'अळंबी': ['mushroom', 'termitomyces', 'fungi'],
  'बुरशी': ['fungi', 'fungus', 'mushroom'],
  'दगडफूल': ['lichen', 'parmotrema'],
  'शैवाल': ['algae', 'spirogyra'],

  // Iconic Pench species transliterations
  marvel: ['मारवेल', 'dichanthium'],
  'मारवेल': ['dichanthium', 'marvel'],
  teak: ['सागवान', 'साग', 'tectona'],
  sagwan: ['सागवान', 'tectona', 'teak'],
  'सागवान': ['tectona', 'teak'],
  'सागौन': ['tectona', 'सागवान', 'teak'],
  bamboo: ['बांबू', 'dendrocalamus', 'bambusa'],
  'बांबू': ['bamboo', 'dendrocalamus', 'bambusa'],
  palas: ['पळस', 'butea'],
  'पळस': ['butea', 'palas'],
  mahua: ['मोह', 'madhuca'],
  moh: ['मोह', 'madhuca', 'mahua'],
  'मोह': ['madhuca', 'mahua'],
  neem: ['कडुलिंब', 'azadirachta'],
  'कडुलिंब': ['azadirachta', 'neem'],
  giloy: ['गुळवेल', 'tinospora'],
  gulvel: ['गुळवेल', 'tinospora', 'giloy'],
  'गुळवेल': ['tinospora', 'giloy'],
  bhuineem: ['भुईनिंब', 'andrographis'],
  kalmegh: ['भुईनिंब', 'andrographis'],
  'भुईनिंब': ['andrographis', 'kalmegh'],
  vetiver: ['वाळा', 'खस', 'chrysopogon', 'vetiveria'],
  khus: ['वाळा', 'chrysopogon', 'vetiver'],
  durva: ['दूर्वा', 'हरळी', 'cynodon'],
  harali: ['हरळी', 'cynodon', 'durva'],
  'हरळी': ['cynodon', 'durva'],
  'दूर्वा': ['cynodon', 'हरळी'],
  kusali: ['कुसळी', 'heteropogon'],
  'कुसळी': ['heteropogon'],
  pawna: ['पवना', 'sehima'],
  'पवना': ['sehima'],
  mushan: ['मुशाण', 'iseilema'],
  anjan: ['अंजन', 'cenchrus', 'hardwickia'],
  beheda: ['बेहडा', 'terminalia'],
  hirda: ['हिरडा', 'terminalia'],
  arjun: ['अर्जुन', 'terminalia'],
  ain: ['ऐन', 'साज', 'terminalia'],
  dhawda: ['धावडा', 'anogeissus'],
  tendu: ['टेंभुर्णी', 'diospyros'],
  charoli: ['चारोळी', 'buchanania'],
  amla: ['आवळा', 'phyllanthus'],
  awala: ['आवळा', 'phyllanthus'],
  bael: ['बेल', 'aegle'],
  banyan: ['वड', 'ficus'],
  peepal: ['पिंपळ', 'ficus'],
  jamun: ['जांभूळ', 'syzygium'],
  gajar: ['गाजरगवत', 'parthenium'],
  ghneri: ['घाणेरी', 'lantana'],
  tantani: ['घाणेरी', 'lantana'],

  // Ailments, habitat, wildlife & forage traits
  fever: ['ताप', 'बुखार', 'antipyretic'],
  'ताप': ['fever', 'antipyretic'],
  'बुखार': ['fever', 'ताप'],
  cough: ['खोकला', 'खांसी', 'cold', 'respiratory'],
  'खोकला': ['cough', 'respiratory'],
  wound: ['जखम', 'घाव', 'antiseptic', 'healing'],
  'जखम': ['wound', 'healing'],
  diabetes: ['मधुमेह', 'sugar', 'antidiabetic'],
  'मधुमेह': ['diabetes'],
  stomach: ['पोट', 'पेट', 'digestion', 'digestive'],
  skin: ['त्वचा', 'eczema', 'ringworm'],
  joint: ['सांधेदुखी', 'arthritis', 'rheumatism'],
  fodder: ['चारा', 'forage', 'palatable', 'high'],
  forage: ['चारा', 'fodder', 'palatable', 'high'],
  'चारा': ['fodder', 'forage', 'palatable'],
  toxic: ['विषारी', 'poisonous', 'unpalatable'],
  poison: ['विषारी', 'toxic'],
  'विषारी': ['toxic', 'poisonous'],
  thorny: ['काटेरी', 'spiny', 'prickly'],
  'काटेरी': ['thorny', 'spiny', 'prickly'],
  wetland: ['पाणथळ', 'aquatic', 'marsh', 'water', 'stream'],
  aquatic: ['पाणथळ', 'water', 'wetland'],
  'पाणथळ': ['wetland', 'aquatic', 'marsh'],
  monsoon: ['पावसाळा', 'rainy', 'july', 'august', 'september'],
  'पावसाळा': ['monsoon', 'rainy', 'august', 'september'],
  winter: ['हिवाळा', 'november', 'december', 'january'],
  'हिवाळा': ['winter', 'december', 'january'],
  summer: ['उन्हाळा', 'march', 'april', 'may'],
  'उन्हाळा': ['summer', 'april', 'may'],
  deer: ['चितळ', 'सांबर', 'chital', 'sambar', 'herbivore'],
  chital: ['चितळ', 'deer', 'forage'],
  sambar: ['सांबर', 'deer', 'forage'],
  gaur: ['गवा', 'bison', 'forage'],
  bird: ['पक्षी', 'birds', 'nectar', 'fruit'],
  aromatic: ['सुगंधी', 'fragrant', 'lemon', 'oil'],
  'सुगंधी': ['aromatic', 'fragrant']
};

/**
 * Common non-scientific English / Marathi-romanized words that should NEVER be mistaken
 * for a Latin botanical genus or species epithet during automatic online species lookup.
 */
const NON_BOTANICAL_STOP_WORDS = new Set([
  'the', 'this', 'that', 'these', 'those', 'and', 'for', 'with', 'from', 'into', 'about',
  'common', 'indian', 'wild', 'forest', 'pench', 'nagpur', 'vidarbha', 'maharashtra',
  'grass', 'grasses', 'tree', 'trees', 'plant', 'plants', 'weed', 'weeds', 'herb', 'herbs',
  'shrub', 'flower', 'flowers', 'leaf', 'leaves', 'root', 'bark', 'seed', 'seeds', 'fruit',
  'medicinal', 'ayurvedic', 'ayurveda', 'fodder', 'forage', 'legume', 'legumes', 'climber',
  'creeper', 'vine', 'parasite', 'epiphyte', 'orchid', 'fungi', 'fungus', 'mushroom', 'lichen',
  'algae', 'monsoon', 'winter', 'summer', 'season', 'calendar', 'month', 'january', 'february',
  'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
  'quiz', 'test', 'game', 'glossary', 'dictionary', 'identify', 'field', 'key', 'parts', 'anatomy',
  'region', 'regional', 'translate', 'translator', 'language', 'marathi', 'hindi', 'english',
  'offline', 'download', 'audio', 'voice', 'sound', 'settings', 'privacy', 'policy', 'help',
  'favorite', 'favorites', 'bookmark', 'bookmarks', 'saved', 'compare', 'search', 'add', 'new',
  'species', 'animal', 'animals', 'tiger', 'deer', 'chital', 'sambar', 'gaur', 'nilgai', 'bird',
  'birds', 'butterfly', 'snake', 'insect', 'fish', 'water', 'river', 'lake', 'hill', 'soil',
  'black', 'white', 'red', 'green', 'yellow', 'blue', 'pink', 'purple', 'orange', 'brown',
  'small', 'large', 'tall', 'short', 'big', 'giant', 'sweet', 'bitter', 'sour', 'spicy',
  'good', 'best', 'high', 'low', 'medium', 'rare', 'native', 'local', 'invasive', 'toxic',
  'poison', 'poisonous', 'edible', 'thorny', 'spiny', 'hairy', 'smooth', 'rough', 'wetland',
  'aquatic', 'fever', 'cough', 'cold', 'pain', 'wound', 'skin', 'stomach', 'diabetes', 'cure',
  'treatment', 'use', 'uses', 'how', 'what', 'which', 'where', 'when', 'who', 'why', 'show',
  'open', 'find', 'list', 'all', 'near', 'type', 'types', 'name', 'names', 'photo', 'photos',
  'image', 'images', 'gavat', 'vruksha', 'jhad', 'aushadhi', 'vanavshadi', 'vanvruksha',
  'maravel', 'marvel', 'sagwan', 'gulvel', 'alambi', 'dagadphool', 'bandgul', 'ranvanda'
]);

/**
 * Unicode- & Devanagari-safe tokenizer:
 * Splits on whitespace and punctuation while preserving Devanagari vowel matras, halants,
 * anusvara, and Latin characters intact.
 */
export function tokenizeSpeciesText(text: string): string[] {
  if (!text) return [];
  return text
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .split(/[\s,.;:/()[\]{}"'?!|–—\-।•▪►★☆✓✔+&]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

export function normalizeSearchTerm(term: string): string {
  return term
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Detects whether a search query looks like a scientific Latin binomial/trinomial
 * (e.g. "Dalbergia sissoo", "Gloriosa superba", "Panicum maximum", "Acacia catechu var. sundra")
 * so the Smart Search Box can automatically verify & add missing species from GBIF/Wikipedia/iNaturalist.
 */
export function detectScientificSpeciesQuery(rawQuery: string): {
  isScientificBinomial: boolean;
  normalizedBinomial: string;
} {
  const cleaned = (rawQuery || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.,;:!?]+$/g, '');

  // Must be pure Latin script (letters, spaces, optional hyphen/dot for var./subsp.)
  if (!cleaned || !/^[A-Za-z][A-Za-z.\-\s]{4,75}$/.test(cleaned)) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length < 2 || parts.length > 4) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }

  const genus = parts[0];
  const epithet = parts[1];

  // Genus >= 3 letters, epithet >= 3 letters (hyphens allowed in compound epithets like "flos-reginae")
  if (!/^[A-Za-z]{3,28}$/.test(genus)) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }
  if (!/^[a-zA-Z]{3,28}(?:-[a-zA-Z]{2,20})?$/.test(epithet)) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }

  // If 3 or 4 words, only allow standard botanical infraspecific qualifiers (var., subsp., ssp., f., x)
  if (parts.length === 3 && !/^(var\.?|subsp\.?|ssp\.?|f\.?|x|[a-z]{3,24})$/i.test(parts[2])) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }
  if (parts.length === 4 && !/^(var\.?|subsp\.?|ssp\.?|f\.?)$/i.test(parts[2])) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }

  const gLow = genus.toLowerCase();
  const eLow = epithet.toLowerCase();

  // Reject normal English / app search phrases
  if (NON_BOTANICAL_STOP_WORDS.has(gLow) || NON_BOTANICAL_STOP_WORDS.has(eLow)) {
    return { isScientificBinomial: false, normalizedBinomial: '' };
  }

  // Normalize canonical casing: Genus capitalized, epithet lowercase
  const formattedGenus = gLow.charAt(0).toUpperCase() + gLow.slice(1);
  const formattedEpithet = eLow;
  const rest = parts.slice(2).map((p) => p.toLowerCase());
  const normalizedBinomial = [formattedGenus, formattedEpithet, ...rest].join(' ');

  return {
    isScientificBinomial: true,
    normalizedBinomial
  };
}

/**
 * Checks whether a scientific name (or genus + epithet) already exists in the catalog,
 * preventing duplicate auto-additions.
 */
export function findExistingSpeciesByScientificName(
  speciesList: GrassSpecies[],
  scientificName: string
): GrassSpecies | undefined {
  const normTarget = normalizeSearchTerm(scientificName).replace(/\s+/g, ' ');
  if (!normTarget) return undefined;
  const targetTwoWords = normTarget.split(' ').slice(0, 2).join(' ');

  return speciesList.find((sp) => {
    const spSci = normalizeSearchTerm(sp.scientificName || '').replace(/\s+/g, ' ');
    if (!spSci) return false;
    if (spSci === normTarget) return true;
    const spTwoWords = spSci.split(' ').slice(0, 2).join(' ');
    if (targetTwoWords.includes(' ') && spTwoWords === targetTwoWords) return true;
    return false;
  });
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
    grass: 'grass gavat गवत घास fodder चारा forage meadow kuran कुरण poaceae',
    legume: 'legume sheng शेंगवर्गीय फलीदार fabaceae nitrogen fodder चारा protein',
    tree: 'tree vruksha vanvruksha वनवृक्ष झाड वृक्ष पेड़ timber canopy wood',
    medicinal: 'medicinal vanavshadi वनौषधी औषधी औषधीय जड़ी-बूटी ayurveda herb',
    weed: 'weed tan तण खरपतवार invasive noxious toxic विषारी',
    climber_parasite:
      'climber creeper vine liana parasite epiphyte orchid vanda वेल वेलवर्गीय बांडगुळ रानवांदा परजीवी लता बेल अमरवेल mistletoe',
    fungi_algae_lichen:
      'fungi fungus mushroom alambi lichen dagadphool algae shaival बुरशी अळंबी मशरूम दगडफूल शैवाल कवक लाइकेन'
  };

  const palatabilityText =
    sp.palatability === 'High'
      ? 'high palatable fodder forage chital sambar gaur deer wildlife चारा उत्तम रुचकर वन्यजीव'
      : sp.palatability === 'Medium'
      ? 'medium palatable fodder forage चारा मध्यम'
      : sp.palatability === 'Unpalatable'
      ? 'unpalatable toxic non-palatable अखाद्य विषारी'
      : 'low palatability';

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
    sp.customRegion,
    sp.floweringSeason,
    sp.seedCharacteristics,
    sp.seedAppearance
  ]
    .filter(Boolean)
    .join(' ');

  const fieldTraits = [
    palatabilityText,
    sp.keyDiagnosticFeatures,
    sp.inflorescenceLook,
    sp.leafBladeFeel,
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
  let hash = len * 31;
  for (let i = 0; i < len; i++) {
    const sp = speciesList[i];
    hash = ((hash << 5) - hash + (sp.id?.length || 0) + (sp.marathiName?.length || 0)) | 0;
  }
  return `v3:${len}:${first}:${mid}:${last}:${hash}`;
}

interface NormalizedSpeciesEntry {
  sp: GrassSpecies;
  marathi: string;
  english: string;
  sci: string;
  family: string;
  locals: string[];
  blob: string;
}

const SEARCH_IDB_NAME = 'pench_search_index_idb';
const SEARCH_IDB_STORE = 'mini_index_v3';
const SEARCH_IDB_VERSION = 2;

function readSearchIndexFromIdb(signature: string): Promise<string | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(SEARCH_IDB_NAME, SEARCH_IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SEARCH_IDB_STORE)) {
          db.createObjectStore(SEARCH_IDB_STORE);
        }
      };
      req.onsuccess = () => {
        try {
          const db = req.result;
          const tx = db.transaction(SEARCH_IDB_STORE, 'readonly');
          const store = tx.objectStore(SEARCH_IDB_STORE);
          const getReq = store.get('payload');
          getReq.onsuccess = () => {
            const val = getReq.result as { signature?: string; indexJson?: string } | undefined;
            db.close();
            if (val && val.signature === signature && typeof val.indexJson === 'string') {
              resolve(val.indexJson);
            } else {
              resolve(null);
            }
          };
          getReq.onerror = () => {
            db.close();
            resolve(null);
          };
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeSearchIndexToIdb(signature: string, indexJson: string): void {
  if (typeof indexedDB === 'undefined') return;
  try {
    const req = indexedDB.open(SEARCH_IDB_NAME, SEARCH_IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SEARCH_IDB_STORE)) {
        db.createObjectStore(SEARCH_IDB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(SEARCH_IDB_STORE, 'readwrite');
        tx.objectStore(SEARCH_IDB_STORE).put({ signature, indexJson }, 'payload');
        tx.oncomplete = () => db.close();
        tx.onerror = () => db.close();
      } catch {}
    };
  } catch {}
}

class OfflineSpeciesSearchEngine {
  private miniSearch: MiniSearch<SpeciesSearchDocument> | null = null;
  private speciesById = new Map<string, GrassSpecies>();
  private normalizedEntries: NormalizedSpeciesEntry[] = [];
  private currentSignature = '';
  private indexWorker: Worker | null = null;
  private buildInFlightSig = '';

  private buildIndexInBackground(speciesList: GrassSpecies[], sig: string): void {
    if (this.buildInFlightSig === sig) return;
    this.buildInFlightSig = sig;

    const finalizeJson = (indexJson: string, persistToStorage: boolean) => {
      if (this.currentSignature !== sig) return;
      try {
        this.miniSearch = MiniSearch.loadJSON<SpeciesSearchDocument>(
          indexJson,
          getMiniSearchOptions()
        );
      } catch {
        // Keep normalized fallback if deserialization fails
      }
      if (persistToStorage) {
        writeSearchIndexToIdb(sig, indexJson);
        if (typeof localStorage !== 'undefined' && indexJson.length < 1_800_000) {
          try {
            localStorage.setItem(INDEX_STORAGE_KEY, indexJson);
            localStorage.setItem(INDEX_SIG_STORAGE_KEY, sig);
          } catch {}
        }
      }
      this.buildInFlightSig = '';
    };

    const runWorkerOrIdleBuild = () => {
      if (this.currentSignature !== sig) {
        this.buildInFlightSig = '';
        return;
      }

      const docs = speciesList.map(buildSearchDocument);

      if (typeof Worker !== 'undefined') {
        try {
          if (!this.indexWorker) {
            this.indexWorker = new Worker(
              new URL('../workers/speciesSearchWorker.ts', import.meta.url),
              { type: 'module' }
            );
          }
          const worker = this.indexWorker;
          worker.onmessage = (ev: MessageEvent<{ type?: string; signature?: string; indexJson?: string }>) => {
            if (ev.data?.type === 'built' && ev.data.signature && ev.data.indexJson) {
              finalizeJson(ev.data.indexJson, true);
            }
          };
          worker.onerror = () => {
            try {
              worker.terminate();
            } catch {}
            this.indexWorker = null;
            this.buildInFlightSig = '';
          };
          worker.postMessage({ type: 'build', signature: sig, docs });
          return;
        } catch {
          // Fall through to idle-sliced build if Worker creation is blocked
        }
      }

      const scheduleIdle =
        typeof window !== 'undefined' && 'requestIdleCallback' in window
          ? (cb: () => void) =>
              (window as unknown as { requestIdleCallback: (fn: () => void, opts?: { timeout: number }) => void })
                .requestIdleCallback(cb, { timeout: 600 })
          : (cb: () => void) => setTimeout(cb, 16);

      scheduleIdle(() => {
        if (this.currentSignature !== sig) {
          this.buildInFlightSig = '';
          return;
        }
        try {
          const index = new MiniSearch<SpeciesSearchDocument>(getMiniSearchOptions());
          index.addAll(docs);
          this.miniSearch = index;
          const serialized = JSON.stringify(index.toJSON());
          writeSearchIndexToIdb(sig, serialized);
        } catch {}
        this.buildInFlightSig = '';
      });
    };

    // Fast path 1: try IndexedDB cache asynchronously without touching main thread JSON.stringify
    void readSearchIndexFromIdb(sig).then((cachedJson) => {
      if (this.currentSignature !== sig) return;
      if (cachedJson) {
        finalizeJson(cachedJson, false);
        return;
      }
      runWorkerOrIdleBuild();
    });
  }

  /**
   * Synchronizes the pre-normalized lookup table immediately and builds/hydrates
   * the full MiniSearch index off the main UI thread (Web Worker + IndexedDB cache)
   * so Android WebView startup & scrolling stay at 60 FPS.
   */
  public syncCatalog(speciesList: GrassSpecies[]): void {
    const sig = computeCatalogSignature(speciesList);
    if (this.currentSignature === sig && (this.miniSearch || this.buildInFlightSig === sig)) {
      return;
    }

    this.speciesById = new Map(speciesList.map((sp) => [sp.id, sp]));
    this.normalizedEntries = speciesList.map((sp) => {
      const marathi = normalizeSearchTerm(sp.marathiName || '');
      const english = normalizeSearchTerm(sp.englishName || '');
      const sci = normalizeSearchTerm(sp.scientificName || '');
      const family = normalizeSearchTerm(sp.family || '');
      const locals = (sp.localNames || []).map((l) => normalizeSearchTerm(l));
      const blob = normalizeSearchTerm(
        [
          sp.medicinalUses,
          sp.medicinalUsesMr,
          sp.habitat,
          sp.distributionInMH,
          sp.ecologicalRole,
          sp.keyDiagnosticFeatures,
          sp.floweringSeason
        ]
          .filter(Boolean)
          .join(' ')
      );
      return { sp, marathi, english, sci, family, locals, blob };
    });
    this.currentSignature = sig;

    // Fast path 0: hydrate immediately from localStorage if exact signature already persisted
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
        // Fall through to IndexedDB + Web Worker build
      }
    }

    this.buildIndexInBackground(speciesList, sig);
  }

  /**
   * Real-time, offline fuzzy + prefix + bilingual-synonym full-text search across all indexed species fields.
   * Serves instant results via pre-normalized table if the background Web Worker index is still warming up.
   */
  public search(
    speciesList: GrassSpecies[],
    rawQuery: string,
    limit?: number
  ): SpeciesSearchHit[] {
    const trimmed = (rawQuery || '').trim();
    if (!trimmed) return [];

    this.syncCatalog(speciesList);

    const queryTokens = tokenizeSpeciesText(trimmed);
    const searchOpts = {
      boost: FIELD_BOOSTS,
      prefix: true,
      fuzzy: (term: string) => {
        if (term.length >= 6) return 0.28;
        if (term.length >= 4) return 0.25;
        if (term.length === 3) return 0.2;
        return false;
      },
      weights: {
        fuzzy: 0.45,
        prefix: 0.78
      }
    };

    // 1. High-precision AND match across all query tokens (skipped gracefully if Web Worker is warming up)
    let rawResults: SearchResult[] = this.miniSearch
      ? this.miniSearch.search(trimmed, {
          ...searchOpts,
          combineWith: 'AND'
        })
      : [];

    // 2. Bilingual/Trilingual synonym expansion if direct query has few matches
    const expandedTerms = new Set<string>();
    for (const tok of queryTokens) {
      const norm = normalizeSearchTerm(tok);
      const syns = QUERY_SYNONYM_MAP[norm];
      if (syns) {
        syns.forEach((s) => expandedTerms.add(s));
      }
    }

    if (this.miniSearch && rawResults.length < 6 && expandedTerms.size > 0) {
      const synonymQuery = Array.from(expandedTerms).join(' ');
      const synResults = this.miniSearch.search(synonymQuery, {
        ...searchOpts,
        combineWith: 'OR'
      });
      const existing = new Set(rawResults.map((r) => String(r.id)));
      for (const r of synResults) {
        if (!existing.has(String(r.id))) {
          rawResults.push({ ...r, score: r.score * 0.78 });
          existing.add(String(r.id));
        }
      }
    }

    // 3. If multi-word query had no strict AND hits, gracefully fall back to OR fuzzy matching
    if (this.miniSearch && rawResults.length === 0 && queryTokens.length > 1) {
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

    // 4. Pre-normalized substring safety net for mid-word Devanagari, family, or short 2+ char queries
    const normQ = normalizeSearchTerm(trimmed);
    const maxCap = limit || 24;
    if (normQ.length >= 2 && hits.length < maxCap) {
      for (const entry of this.normalizedEntries) {
        const { sp } = entry;
        if (seenIds.has(sp.id)) continue;
        const inMarathi = entry.marathi.includes(normQ);
        const inEnglish = entry.english.includes(normQ);
        const inSci = entry.sci.includes(normQ);
        const inFamily = entry.family.includes(normQ);
        const inLocal = entry.locals.some((l) => l.includes(normQ));
        const inBlob = normQ.length >= 3 && entry.blob.includes(normQ);
        if (inMarathi || inEnglish || inSci || inFamily || inLocal || inBlob) {
          seenIds.add(sp.id);
          hits.push({
            species: sp,
            score: inSci || inMarathi || inEnglish ? 2.8 : inFamily || inLocal ? 1.9 : 1.2,
            matchedTerms: [normQ],
            matchedFields: [
              inMarathi
                ? 'marathiName'
                : inEnglish
                ? 'englishName'
                : inSci
                ? 'scientificName'
                : inFamily
                ? 'taxonomy'
                : inLocal
                ? 'localNames'
                : 'fieldTraits'
            ]
          });
        }
      }
    }

    // Boost exact scientific/name matches cleanly to the very top
    hits.sort((a, b) => {
      const aExact =
        normalizeSearchTerm(a.species.scientificName) === normQ ||
        normalizeSearchTerm(a.species.marathiName) === normQ ||
        normalizeSearchTerm(a.species.englishName) === normQ;
      const bExact =
        normalizeSearchTerm(b.species.scientificName) === normQ ||
        normalizeSearchTerm(b.species.marathiName) === normQ ||
        normalizeSearchTerm(b.species.englishName) === normQ;
      if (aExact !== bExact) return aExact ? -1 : 1;
      return b.score - a.score;
    });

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

interface AppFeatureDefinition {
  id: string;
  iconKey: AppFeatureSearchHit['iconKey'];
  action: AppFeatureAction;
  titleMr: string;
  titleHi: string;
  titleEn: string;
  subtitleMr: string;
  subtitleHi: string;
  subtitleEn: string;
  badgeMr: string;
  badgeHi: string;
  badgeEn: string;
  keywords: string[];
}

const MONTH_FEATURES: AppFeatureDefinition[] = [
  { id: 'month_1', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 1 }, titleMr: 'जानेवारी — हिवाळी वनस्पती दिनदर्शिका', titleHi: 'जनवरी — शीतकालीन वनस्पति कैलेंडर', titleEn: 'January — Seasonal Flora Calendar', subtitleMr: 'जानेवारीत फुलणाऱ्या व दिसणाऱ्या पेंच प्रजाती पहा', subtitleHi: 'जनवरी में खिलने वाली पेंच प्रजातियाँ देखें', subtitleEn: 'Browse Pench species active in January', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['january', 'jan', 'जानेवारी', 'जनवरी', 'winter', 'हिवाळा', 'शीत'] },
  { id: 'month_2', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 2 }, titleMr: 'फेब्रुवारी — वनस्पती दिनदर्शिका', titleHi: 'फरवरी — वनस्पति कैलेंडर', titleEn: 'February — Seasonal Flora Calendar', subtitleMr: 'फेब्रुवारीतील फुलोरा व पळस बहर पहा', subtitleHi: 'फरवरी के फूल और पलाश बहार देखें', subtitleEn: 'Browse Pench flora active in February', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['february', 'feb', 'फेब्रुवारी', 'फरवरी', 'spring', 'वसंत'] },
  { id: 'month_3', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 3 }, titleMr: 'मार्च — उन्हाळी वनस्पती दिनदर्शिका', titleHi: 'मार्च — ग्रीष्म वनस्पति कैलेंडर', titleEn: 'March — Seasonal Flora Calendar', subtitleMr: 'मार्चमध्ये फुलणारे वृक्ष व वनस्पती पहा', subtitleHi: 'मार्च में खिलने वाले वृक्ष व वनस्पति देखें', subtitleEn: 'Browse Pench flora active in March', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['march', 'mar', 'मार्च', 'summer', 'उन्हाळा', 'ग्रीष्म'] },
  { id: 'month_4', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 4 }, titleMr: 'एप्रिल — वनस्पती दिनदर्शिका', titleHi: 'अप्रैल — वनस्पति कैलेंडर', titleEn: 'April — Seasonal Flora Calendar', subtitleMr: 'एप्रिलमधील मोह, पळस व उन्हाळी वनस्पती पहा', subtitleHi: 'अप्रैल की ग्रीष्म वनस्पतियाँ देखें', subtitleEn: 'Browse Pench flora active in April', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['april', 'apr', 'एप्रिल', 'अप्रैल', 'summer', 'उन्हाळा'] },
  { id: 'month_5', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 5 }, titleMr: 'मे — वनस्पती दिनदर्शिका', titleHi: 'मई — वनस्पति कैलेंडर', titleEn: 'May — Seasonal Flora Calendar', subtitleMr: 'मे महिन्यातील उन्हाळी फळे व वृक्ष पहा', subtitleHi: 'मई माह के फल और वनवृक्ष देखें', subtitleEn: 'Browse Pench flora active in May', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['may', 'मे', 'मई', 'summer', 'उन्हाळा', 'गर्मी'] },
  { id: 'month_6', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 6 }, titleMr: 'जून — मान्सून आगमन दिनदर्शिका', titleHi: 'जून — मानसून आगमन कैलेंडर', titleEn: 'June — Early Monsoon Flora Calendar', subtitleMr: 'जूनमध्ये उगवणारे कोवळे गवत व कंद पहा', subtitleHi: 'जून में उगने वाली घास व वनस्पति देखें', subtitleEn: 'Browse early monsoon flora in June', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['june', 'jun', 'जून', 'monsoon', 'पावसाळा', 'मानसून', 'rain'] },
  { id: 'month_7', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 7 }, titleMr: 'जुलै — पावसाळी वनस्पती दिनदर्शिका', titleHi: 'जुलाई — वर्षाकालीन वनस्पति कैलेंडर', titleEn: 'July — Monsoon Flora Calendar', subtitleMr: 'जुलैतील हिरवी कुरणे, अळंबी व रानभाज्या पहा', subtitleHi: 'जुलाई की हरी घास व मशरूम देखें', subtitleEn: 'Browse lush monsoon grasses & fungi in July', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['july', 'jul', 'जुलै', 'जुलाई', 'monsoon', 'पावसाळा', 'मानसून', 'rainy'] },
  { id: 'month_8', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 8 }, titleMr: 'ऑगस्ट — पावसाळी बहर दिनदर्शिका', titleHi: 'अगस्त — वर्षाकालीन कैलेंडर', titleEn: 'August — Peak Monsoon Flora Calendar', subtitleMr: 'ऑगस्टमधील फुलणारी गवते व रानफुले पहा', subtitleHi: 'अगस्त में खिलने वाली घास व फूल देखें', subtitleEn: 'Browse peak monsoon blooms in August', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['august', 'aug', 'ऑगस्ट', 'अगस्त', 'monsoon', 'पावसाळा', 'मानसून'] },
  { id: 'month_9', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 9 }, titleMr: 'सप्टेंबर — गवत फुलोरा दिनदर्शिका', titleHi: 'सितंबर — घास पुष्पन कैलेंडर', titleEn: 'September — Grass Flowering Calendar', subtitleMr: 'सप्टेंबरमधील गवतांचे तुरे व बीजोत्पादन पहा', subtitleHi: 'सितंबर के घास पुष्पक्रम देखें', subtitleEn: 'Browse grass inflorescences in September', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['september', 'sep', 'sept', 'सप्टेंबर', 'सितंबर', 'monsoon', 'पावसाळा'] },
  { id: 'month_10', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 10 }, titleMr: 'ऑक्टोबर — शरद वनस्पती दिनदर्शिका', titleHi: 'अक्टूबर — शरद वनस्पति कैलेंडर', titleEn: 'October — Post-Monsoon Flora Calendar', subtitleMr: 'ऑक्टोबरमधील बियाणे संकलन व कुरण प्रजाती पहा', subtitleHi: 'अक्टूबर में बीज संकलन व प्रजातियाँ देखें', subtitleEn: 'Browse post-monsoon seed harvest flora in October', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['october', 'oct', 'ऑक्टोबर', 'अक्टूबर', 'autumn', 'शरद', 'seed', 'बियाणे'] },
  { id: 'month_11', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 11 }, titleMr: 'नोव्हेंबर — वनस्पती दिनदर्शिका', titleHi: 'नवंबर — वनस्पति कैलेंडर', titleEn: 'November — Seasonal Flora Calendar', subtitleMr: 'नोव्हेंबरमधील परिपक्व गवते व वनौषधी पहा', subtitleHi: 'नवंबर की परिपक्व घास व वनौषधियाँ देखें', subtitleEn: 'Browse mature grasses & herbs in November', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['november', 'nov', 'नोव्हेंबर', 'नवंबर', 'winter', 'हिवाळा'] },
  { id: 'month_12', iconKey: 'calendar', action: { type: 'category', category: 'grass', openCalendar: true, monthId: 12 }, titleMr: 'डिसेंबर — हिवाळी वनस्पती दिनदर्शिका', titleHi: 'दिसंबर — शीतकालीन वनस्पति कैलेंडर', titleEn: 'December — Winter Flora Calendar', subtitleMr: 'डिसेंबरमधील हिवाळी फुलोरा व वनस्पती पहा', subtitleHi: 'दिसंबर की शीतकालीन वनस्पतियाँ देखें', subtitleEn: 'Browse winter Pench flora in December', badgeMr: 'दिनदर्शिका', badgeHi: 'कैलेंडर', badgeEn: 'Calendar', keywords: ['december', 'dec', 'डिसेंबर', 'दिसंबर', 'winter', 'हिवाळा', 'सर्दी'] }
];

/**
 * Matches ANY application-related keyword (categories, field tools, seasons, months, quiz,
 * glossary, translator, bookmarks, offline downloads, settings, privacy/about) 100% offline.
 */
export function searchAppFeatures(
  rawQuery: string,
  lang: Language,
  counts: {
    grass: number;
    tree: number;
    medicinal: number;
    medicinalHerbs: number;
    legume: number;
    weed: number;
    climber_parasite: number;
    fungi_algae_lichen: number;
    favorites: number;
  }
): AppFeatureSearchHit[] {
  const normQ = normalizeSearchTerm(rawQuery);
  if (normQ.length < 2) return [];
  const queryTokens = tokenizeSpeciesText(normQ);
  const currentMonth = new Date().getMonth() + 1;

  const catalog: AppFeatureDefinition[] = [
    {
      id: 'cat_grass',
      iconKey: 'grass',
      action: { type: 'category', category: 'grass' },
      titleMr: `गवत प्रजाती विभाग (${counts.grass})`,
      titleHi: `घास प्रजातियाँ विभाग (${counts.grass})`,
      titleEn: `Grasses & Meadows (${counts.grass})`,
      subtitleMr: 'पेंच कुरण गवते, चारा दर्जा, तुरे व ओळख',
      subtitleHi: 'पेंच चरागाह घास, चारा गुणवत्ता और पहचान',
      subtitleEn: 'Pench meadow grasses, forage quality & field ID',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['grass', 'grasses', 'gavat', 'meadow', 'kuran', 'pasture', 'poaceae', 'fodder', 'forage', 'grazing', 'bamboo', 'गवत', 'घास', 'कुरण', 'चारा', 'बांबू']
    },
    {
      id: 'cat_tree',
      iconKey: 'tree',
      action: { type: 'category', category: 'tree' },
      titleMr: `वनवृक्ष विभाग (${counts.tree})`,
      titleHi: `वनवृक्ष विभाग (${counts.tree})`,
      titleEn: `Forest Trees (${counts.tree})`,
      subtitleMr: 'सागवान, मोह, पळस, ऐन व वन्यजीव उपयोगी झाडे',
      subtitleHi: 'सागौन, महुआ, पलाश और वन्यजीव उपयोगी वृक्ष',
      subtitleEn: 'Teak, Mahua, Palas & native Pench canopy trees',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['tree', 'trees', 'vruksha', 'vanvruksha', 'jhad', 'forest', 'timber', 'wood', 'bark', 'canopy', 'fruit', 'वनवृक्ष', 'वृक्ष', 'झाड', 'झाडे', 'पेड़', 'जंगल']
    },
    {
      id: 'cat_medicinal',
      iconKey: 'medicinal',
      action: { type: 'category', category: 'medicinal' },
      titleMr: `वनौषधी विभाग (${counts.medicinal})`,
      titleHi: `वनौषधियाँ विभाग (${counts.medicinal})`,
      titleEn: `Medicinal Flora (${counts.medicinal})`,
      subtitleMr: 'आयुर्वेदिक वनस्पती, उपयोगी भाग व पारंपरिक उपयोग',
      subtitleHi: 'आयुर्वेदिक औषधीय पौधे व पारंपरिक उपयोग',
      subtitleEn: 'Ayurvedic herbs, parts used & ethnobotanical notes',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['medicinal', 'medicine', 'ayurveda', 'ayurvedic', 'herb', 'herbs', 'aushadhi', 'vanavshadi', 'remedy', 'health', 'treatment', 'वनौषधी', 'औषधी', 'औषधीय', 'आयुर्वेद', 'जड़ी', 'बूटी', 'उपचार']
    },
    {
      id: 'cat_medicinal_herbs',
      iconKey: 'medicinal',
      action: { type: 'category', category: 'medicinal', medicinalSub: 'herb' },
      titleMr: `औषधी रोपटी (${counts.medicinalHerbs})`,
      titleHi: `औषधीय जड़ी-बूटियाँ (${counts.medicinalHerbs})`,
      titleEn: `Medicinal Herbs (${counts.medicinalHerbs})`,
      subtitleMr: 'लहान औषधी रोपटी व रानवनस्पती फिल्टर',
      subtitleHi: 'छोटे औषधीय पौधे और जड़ी-बूटियाँ',
      subtitleEn: 'Filtered collection of herbaceous medicinal plants',
      badgeMr: 'फिल्टर',
      badgeHi: 'फ़िल्टर',
      badgeEn: 'Filter',
      keywords: ['herb', 'herbs', 'ropati', 'रोपटी', 'औषधी रोपटी', 'जड़ी-बूटियाँ', 'जड़ी-बूटी']
    },
    {
      id: 'cat_legume',
      iconKey: 'legume',
      action: { type: 'category', category: 'legume' },
      titleMr: `शेंगवर्गीय वनस्पती (${counts.legume})`,
      titleHi: `फलीदार वनस्पतियाँ (${counts.legume})`,
      titleEn: `Forest Legumes (${counts.legume})`,
      subtitleMr: 'नायट्रोजन स्थिरीकरण व प्रथिनयुक्त वन्यजीव चारा',
      subtitleHi: 'नाइट्रोजन स्थिरीकरण व प्रोटीनयुक्त चारा',
      subtitleEn: 'Nitrogen-fixing Fabaceae legumes & wildlife browse',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['legume', 'legumes', 'fabaceae', 'sheng', 'pod', 'bean', 'nitrogen', 'protein', 'शेंगवर्गीय', 'शेंग', 'फलीदार', 'नायट्रोजन']
    },
    {
      id: 'cat_weed',
      iconKey: 'weed',
      action: { type: 'category', category: 'weed' },
      titleMr: `जंगल तण व आक्रमक वनस्पती (${counts.weed})`,
      titleHi: `खरपतवार व आक्रामक पौधे (${counts.weed})`,
      titleEn: `Forest Weeds & Invasives (${counts.weed})`,
      subtitleMr: 'गाजरगवत, घाणेरी, नियंत्रण उपाय व पर्यावरणीय परिणाम',
      subtitleHi: 'आक्रामक खरपतवार, प्रभाव और नियंत्रण उपाय',
      subtitleEn: 'Invasive & noxious forest weeds with control methods',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['weed', 'weeds', 'invasive', 'noxious', 'toxic', 'poison', 'control', 'tan', 'तण', 'खरपतवार', 'आक्रमक', 'विषारी', 'नियंत्रण']
    },
    {
      id: 'cat_climber',
      iconKey: 'climber',
      action: { type: 'category', category: 'climber_parasite' },
      titleMr: `रानवांदा, वेलवर्गीय व बांडगुळ (${counts.climber_parasite})`,
      titleHi: `जंगली वांदा, बेलें व परजीवी (${counts.climber_parasite})`,
      titleEn: `Wild Vanda, Climbers & Parasites (${counts.climber_parasite})`,
      subtitleMr: 'ऑर्किड, वेली, लता आणि परजीवी वनस्पती',
      subtitleHi: 'ऑर्किड, लताएँ, बेलें और परजीवी पौधे',
      subtitleEn: 'Epiphytic orchids, forest lianas, climbers & mistletoes',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['climber', 'climbers', 'creeper', 'creepers', 'vine', 'liana', 'parasite', 'parasitic', 'epiphyte', 'orchid', 'vanda', 'mistletoe', 'vel', 'bandgul', 'वेल', 'वेलवर्गीय', 'बांडगुळ', 'रानवांदा', 'परजीवी', 'बेल', 'लता', 'अमरवेल']
    },
    {
      id: 'cat_fungi',
      iconKey: 'fungi',
      action: { type: 'category', category: 'fungi_algae_lichen' },
      titleMr: `बुरशी, अळंबी, शैवाल व दगडफूल (${counts.fungi_algae_lichen})`,
      titleHi: `कवक, मशरूम, शैवाल व लाइकेन (${counts.fungi_algae_lichen})`,
      titleEn: `Fungi, Algae & Lichens (${counts.fungi_algae_lichen})`,
      subtitleMr: 'वारूळ अळंबी, जंगली मशरूम, दगडफूल व शैवाल',
      subtitleHi: 'जंगली मशरूम, कवक, पत्थर फूल व शैवाल',
      subtitleEn: 'Termite mushrooms, polypores, rock lichens & algae',
      badgeMr: 'विभाग',
      badgeHi: 'श्रेणी',
      badgeEn: 'Category',
      keywords: ['fungi', 'fungus', 'mushroom', 'mushrooms', 'alambi', 'lichen', 'lichens', 'dagadphool', 'algae', 'alga', 'shaival', 'burshi', 'बुरशी', 'अळंबी', 'मशरूम', 'दगडफूल', 'शैवाल', 'कवक', 'लाइकेन']
    },
    {
      id: 'tool_identify',
      iconKey: 'identify',
      action: { type: 'identify', subTab: 'toughKey' },
      titleMr: 'प्रजाती ओळख की (Field ID Key)',
      titleHi: 'प्रजाति पहचान कुंजी (Field ID Key)',
      titleEn: 'Interactive Field ID Key',
      subtitleMr: 'पाने, तुरे व लक्षणांवरून वनस्पती झटपट ओळखा',
      subtitleHi: 'पत्तियों व लक्षणों से वनस्पति तुरंत पहचानें',
      subtitleEn: 'Identify unknown grasses & flora step-by-step by traits',
      badgeMr: 'साधन',
      badgeHi: 'उपकरण',
      badgeEn: 'Tool',
      keywords: ['identify', 'identification', 'id', 'key', 'tough', 'field key', 'find plant', 'recognize', 'olkha', 'olakh', 'ओळख', 'ओळखा', 'पहचान', 'पहचानें', 'कसे ओळखावे']
    },
    {
      id: 'tool_regional',
      iconKey: 'regional',
      action: { type: 'identify', subTab: 'regional' },
      titleMr: 'प्रदेशानुसार वनस्पती (विदर्भ / पेंच / महाराष्ट्र)',
      titleHi: 'क्षेत्रानुसार वनस्पति (विदर्भ / पेंच / महाराष्ट्र)',
      titleEn: 'Regional Flora Explorer',
      subtitleMr: 'जिल्हा व व्याघ्र प्रकल्पानुसार स्थानिक प्रजाती पहा',
      subtitleHi: 'जिले व क्षेत्र के अनुसार स्थानीय प्रजातियाँ देखें',
      subtitleEn: 'Explore species by Pench, Vidarbha & Maharashtra districts',
      badgeMr: 'साधन',
      badgeHi: 'उपकरण',
      badgeEn: 'Tool',
      keywords: ['region', 'regional', 'district', 'pench', 'nagpur', 'vidarbha', 'maharashtra', 'tadoba', 'melghat', 'map', 'area', 'location', 'प्रदेश', 'प्रदेशानुसार', 'क्षेत्र', 'जिल्हा', 'पेंच', 'नागपूर', 'विदर्भ', 'महाराष्ट्र']
    },
    {
      id: 'tool_parts',
      iconKey: 'parts',
      action: { type: 'identify', subTab: 'parts' },
      titleMr: 'गवताचे अवयव व रचना (Anatomy)',
      titleHi: 'घास के अंग व संरचना (Anatomy)',
      titleEn: 'Grass Anatomy & Botanical Parts',
      subtitleMr: 'लिग्यूल, ऑरिकल, कॉलर, पान व तुरा रचना शिका',
      subtitleHi: 'लिग्यूल, कॉलर, पत्ती और पुष्पक्रम समझें',
      subtitleEn: 'Visual guide to ligule, auricle, collar, blade & spikelet',
      badgeMr: 'अभ्यास',
      badgeHi: 'अध्ययन',
      badgeEn: 'Guide',
      keywords: ['parts', 'anatomy', 'morphology', 'structure', 'ligule', 'auricle', 'collar', 'sheath', 'blade', 'spikelet', 'inflorescence', 'awn', 'node', 'culm', 'अवयव', 'भाग', 'रचना', 'लिग्यूल', 'तुरा']
    },
    {
      id: 'tool_glossary',
      iconKey: 'glossary',
      action: { type: 'identify', subTab: 'glossary' },
      titleMr: 'वनस्पतिशास्त्र शब्दकोश (Glossary)',
      titleHi: 'वनस्पति विज्ञान शब्दकोश (Glossary)',
      titleEn: 'Botanical Field Glossary',
      subtitleMr: 'शास्त्रीय शब्दांचे सोपे मराठी, हिंदी व इंग्रजी अर्थ',
      subtitleHi: 'वैज्ञानिक शब्दों के सरल अर्थ देखें',
      subtitleEn: 'Plain-language Marathi, Hindi & English botanical terms',
      badgeMr: 'साधन',
      badgeHi: 'उपकरण',
      badgeEn: 'Tool',
      keywords: ['glossary', 'dictionary', 'terms', 'meaning', 'definition', 'vocabulary', 'shabdakosh', 'शब्दकोश', 'शब्दार्थ', 'अर्थ', 'परिभाषा']
    },
    {
      id: 'tool_calendar',
      iconKey: 'calendar',
      action: { type: 'category', category: 'grass', openCalendar: true, monthId: currentMonth },
      titleMr: 'मासिक वनस्पती दिनदर्शिका (Calendar)',
      titleHi: 'मासिक वनस्पति कैलेंडर (Calendar)',
      titleEn: 'Seasonal Flora Calendar',
      subtitleMr: 'महिन्यानुसार फुलणाऱ्या व उगवणाऱ्या प्रजाती पहा',
      subtitleHi: 'महीने के अनुसार खिलने वाली प्रजातियाँ देखें',
      subtitleEn: 'Filter Pench flora by active month & season',
      badgeMr: 'दिनदर्शिका',
      badgeHi: 'कैलेंडर',
      badgeEn: 'Calendar',
      keywords: ['calendar', 'month', 'monthly', 'season', 'seasonal', 'bloom', 'blooming', 'flowering', 'monsoon', 'winter', 'summer', 'dinadarshika', 'दिनदर्शिका', 'कैलेंडर', 'महिना', 'माह', 'हंगाम', 'ऋतू', 'पावसाळा', 'हिवाळा', 'उन्हाळा']
    },
    {
      id: 'tool_translator',
      iconKey: 'translator',
      action: { type: 'translator' },
      titleMr: 'भाषा अनुवादक (मराठी ↔ हिंदी ↔ English)',
      titleHi: 'भाषा अनुवादक (मराठी ↔ हिंदी ↔ English)',
      titleEn: 'Language & Translator Tool',
      subtitleMr: 'अ‍ॅपची भाषा बदला किंवा वनस्पती शब्द अनुवादित करा',
      subtitleHi: 'ऐप भाषा बदलें या वनस्पति शब्द अनुवाद करें',
      subtitleEn: 'Switch language or translate botanical text',
      badgeMr: 'साधन',
      badgeHi: 'उपकरण',
      badgeEn: 'Tool',
      keywords: ['translate', 'translator', 'translation', 'language', 'marathi', 'hindi', 'english', 'bhasha', 'anuvad', 'अनुवाद', 'अनुवादक', 'भाषांतर', 'भाषा', 'मराठी', 'हिंदी']
    },
    {
      id: 'tool_favorites',
      iconKey: 'favorites',
      action: { type: 'category', category: 'grass', onlyFavs: true },
      titleMr: `आवडत्या / जतन प्रजाती (${counts.favorites})`,
      titleHi: `पसंदीदा / सहेजी गई प्रजातियाँ (${counts.favorites})`,
      titleEn: `Saved Bookmarks (${counts.favorites})`,
      subtitleMr: 'तुम्ही स्टार केलेल्या सर्व प्रजाती एका जागी पहा',
      subtitleHi: 'आपकी स्टार की गई सभी प्रजातियाँ देखें',
      subtitleEn: 'Open all your bookmarked & starred species',
      badgeMr: 'जतन',
      badgeHi: 'सहेजे',
      badgeEn: 'Saved',
      keywords: ['favorite', 'favorites', 'favourite', 'favourites', 'bookmark', 'bookmarks', 'saved', 'star', 'starred', 'wishlist', 'आवडत्या', 'आवडते', 'पसंदीदा', 'बुकमार्क', 'जतन']
    },
    {
      id: 'tool_quiz',
      iconKey: 'quiz',
      action: { type: 'quiz' },
      titleMr: 'पेंच वनस्पती ओळख प्रश्नमंजुषा (Mini-Quiz)',
      titleHi: 'पेंच वनस्पति पहचान क्विज़ (Mini-Quiz)',
      titleEn: 'Identify This Pench Species Quiz',
      subtitleMr: 'फोटो पाहून पेंचमधील वनस्पती ओळखा व सराव करा',
      subtitleHi: 'फोटो देखकर पेंच प्रजाति पहचानें और अभ्यास करें',
      subtitleEn: 'Practice visual field ID with instant feedback',
      badgeMr: 'क्विझ',
      badgeHi: 'क्विज़',
      badgeEn: 'Quiz',
      keywords: ['quiz', 'test', 'game', 'practice', 'challenge', 'exam', 'learn', 'study', 'प्रश्नमंजुषा', 'क्विझ', 'क्विज़', 'चाचणी', 'खेळ', 'सराव', 'अभ्यास']
    },
    {
      id: 'tool_offline',
      iconKey: 'offline',
      action: { type: 'offline_download' },
      titleMr: 'ऑफलाइन फोटो व आवाज पॅक डाउनलोड',
      titleHi: 'ऑफ़लाइन फोटो और ऑडियो पैक डाउनलोड',
      titleEn: 'Offline Photos & Audio Pack',
      subtitleMr: 'जंगलात इंटरनेटशिवाय वापरण्यासाठी संपूर्ण संच जतन करा',
      subtitleHi: 'बिना इंटरनेट उपयोग के लिए पूरा डेटा सहेजें',
      subtitleEn: 'Download species photos & voice guides for zero-signal use',
      badgeMr: 'ऑफलाइन',
      badgeHi: 'ऑफ़लाइन',
      badgeEn: 'Offline',
      keywords: ['offline', 'download', 'cache', 'pack', 'internet', 'network', 'signal', 'audio', 'voice', 'pronunciation', 'tts', 'speak', 'listen', 'ऑफलाइन', 'ऑफ़लाइन', 'डाउनलोड', 'आवाज', 'ध्वनी', 'उच्चार', 'ऐका']
    },
    {
      id: 'tool_settings',
      iconKey: 'settings',
      action: { type: 'settings' },
      titleMr: 'अ‍ॅप सेटिंग्ज व फॉन्ट / जंगल ध्वनी',
      titleHi: 'ऐप सेटिंग्स व फॉन्ट / वन ध्वनि',
      titleEn: 'App Settings, Font & Forest Sound',
      subtitleMr: 'अक्षरांचा आकार, भाषा, जंगल आवाज व डेटा व्यवस्थापन',
      subtitleHi: 'फॉन्ट आकार, भाषा, वन ध्वनि और डेटा प्रबंधन',
      subtitleEn: 'Adjust font scale, language, forest ambience & offline data',
      badgeMr: 'सेटिंग्ज',
      badgeHi: 'सेटिंग्स',
      badgeEn: 'Settings',
      keywords: ['settings', 'setting', 'preferences', 'font', 'text size', 'ambience', 'forest sound', 'volume', 'storage', 'clear cache', 'reset', 'सेटिंग्ज', 'सेटिंग्स', 'फॉन्ट', 'आकार', 'ध्वनी']
    },
    {
      id: 'tool_about',
      iconKey: 'about',
      action: { type: 'about' },
      titleMr: 'अ‍ॅप माहिती, गोपनीयता व संदर्भ (About)',
      titleHi: 'ऐप जानकारी, गोपनीयता व संदर्भ (About)',
      titleEn: 'About, Sources & Privacy Policy',
      subtitleMr: 'अ‍ॅपची माहिती, गोपनीयता धोरण व संपर्क',
      subtitleHi: 'ऐप परिचय, गोपनीयता नीति व संपर्क जानकारी',
      subtitleEn: 'App overview, botanical sources, privacy & contact info',
      badgeMr: 'माहिती',
      badgeHi: 'जानकारी',
      badgeEn: 'Info',
      keywords: ['about', 'info', 'information', 'privacy', 'policy', 'disclaimer', 'contact', 'developer', 'author', 'version', 'help', 'govind', 'माहिती', 'जानकारी', 'गोपनीयता', 'संपर्क', 'मदत']
    },
    ...MONTH_FEATURES
  ];

  const scored: AppFeatureSearchHit[] = [];

  for (const item of catalog) {
    let score = 0;
    const titleCombined = normalizeSearchTerm(`${item.titleMr} ${item.titleHi} ${item.titleEn}`);
    const subCombined = normalizeSearchTerm(`${item.subtitleMr} ${item.subtitleHi} ${item.subtitleEn}`);

    for (const kw of item.keywords) {
      const nkw = normalizeSearchTerm(kw);
      if (nkw === normQ) {
        score = Math.max(score, 100);
      } else if (nkw.startsWith(normQ) && normQ.length >= 2) {
        score = Math.max(score, 80);
      } else if (normQ.includes(nkw) && nkw.length >= 3) {
        score = Math.max(score, 72);
      } else {
        for (const qt of queryTokens) {
          if (qt.length < 2) continue;
          if (nkw === qt) score = Math.max(score, 88);
          else if (nkw.startsWith(qt) && qt.length >= 3) score = Math.max(score, 66);
        }
      }
    }

    if (score === 0 && normQ.length >= 3) {
      if (titleCombined.includes(normQ)) score = 60;
      else if (subCombined.includes(normQ)) score = 40;
    }

    if (score > 0) {
      scored.push({
        id: item.id,
        title: lang === 'mr' ? item.titleMr : lang === 'hi' ? item.titleHi : item.titleEn,
        subtitle: lang === 'mr' ? item.subtitleMr : lang === 'hi' ? item.subtitleHi : item.subtitleEn,
        badge: lang === 'mr' ? item.badgeMr : lang === 'hi' ? item.badgeHi : item.badgeEn,
        iconKey: item.iconKey,
        action: item.action,
        score
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5);
}
