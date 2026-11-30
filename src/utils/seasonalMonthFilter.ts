/**
 * Shared Seasonal & Monthly Filtering Engine
 * Used consistently by HomeHubView (Seasonal Notifications) and SpeciesList (Monthly Calendar)
 * so seasonal highlights and monthly calendar results always stay 100% synchronized.
 */

import { GrassSpecies, Language } from '../types';
import { calculateBotanicalImportance, isPenchLocalSpecies } from '../data/grasses';
import { getFloweringMonthNumbers, getSeedHarvestMonthNumbers } from './seedHarvestHelper';

export type MonthSymbolType =
  | 'seed_harvest'
  | 'early_bloom'
  | 'peak_bloom'
  | 'wild_fruit'
  | 'monsoon_sow'
  | 'fresh_sprout'
  | 'bloom_and_seed';

export interface MonthInfo {
  id: number; // 1 = Jan .. 12 = Dec
  nameMr: string;
  nameEn: string;
  nameHi: string;
  shortMr: string;
  shortEn: string;
  shortHi: string;
  seasonContextMr: string;
  seasonContextHi: string;
  seasonContextEn: string;
  specialTagMr: string;
  specialTagHi: string;
  specialTagEn: string;
  symbolType: MonthSymbolType;
  status: 'flower_and_seed' | 'flower' | 'seed' | 'dormant';
  filterKeywords: string[];
}

export const MONTHS_DATA: MonthInfo[] = [
  {
    id: 1,
    nameMr: 'जानेवारी',
    nameEn: 'January',
    nameHi: 'जनवरी',
    shortMr: 'जाने',
    shortEn: 'Jan',
    shortHi: 'जन',
    seasonContextMr: 'उशिराचे बियाणे संकलन, फळधारणा व सुकवणे',
    seasonContextHi: 'देरी से बीज संग्रहण, फलन व सुखाना',
    seasonContextEn: 'Late seed collection, winter fruiting & sun-drying',
    specialTagMr: 'बीज संकलन',
    specialTagHi: 'बीज संग्रह',
    specialTagEn: 'Seed Drying',
    symbolType: 'seed_harvest',
    status: 'seed',
    filterKeywords: ['jan', 'जानेवारी']
  },
  {
    id: 2,
    nameMr: 'फेब्रुवारी',
    nameEn: 'February',
    nameHi: 'फरवरी',
    shortMr: 'फेब्रु',
    shortEn: 'Feb',
    shortHi: 'फर',
    seasonContextMr: 'बियाणे साठवणूक, पळस-सावर बहर प्रारंभ',
    seasonContextHi: 'बीज भंडारण व पलाश-सेमल पुष्पन प्रारंभ',
    seasonContextEn: 'Seed storage & early Palash/Semal flowering',
    specialTagMr: 'बहर प्रारंभ',
    specialTagHi: 'बहार प्रारंभ',
    specialTagEn: 'Early Bloom',
    symbolType: 'early_bloom',
    status: 'seed',
    filterKeywords: ['feb', 'फेब्रुवारी']
  },
  {
    id: 3,
    nameMr: 'मार्च',
    nameEn: 'March',
    nameHi: 'मार्च',
    shortMr: 'मार्च',
    shortEn: 'Mar',
    shortHi: 'मार्च',
    seasonContextMr: 'पळस, सावर, महुआ बहर व उन्हाळी फळे',
    seasonContextHi: 'पलाश, सेमल, महुआ बहार व ग्रीष्मकालीन फल',
    seasonContextEn: 'Flame of Forest, Semal & Mahua peak flowering',
    specialTagMr: 'वृक्ष फुलोरा',
    specialTagHi: 'वृक्ष पुष्पन',
    specialTagEn: 'Tree Blooms',
    symbolType: 'peak_bloom',
    status: 'flower',
    filterKeywords: ['mar', 'मार्च']
  },
  {
    id: 4,
    nameMr: 'एप्रिल',
    nameEn: 'April',
    nameHi: 'अप्रैल',
    shortMr: 'एप्रि',
    shortEn: 'Apr',
    shortHi: 'अप्रै',
    seasonContextMr: 'महुआ, चारोळी, तेंदू व बेल फळ हंगाम',
    seasonContextHi: 'महुआ, चारोली, तेंदू व बेल फल मौसम',
    seasonContextEn: 'Mahua, Charoli, Tendu & Bel peak fruiting',
    specialTagMr: 'रानमेवा फळे',
    specialTagHi: 'वन फल पर्व',
    specialTagEn: 'Wild Fruits',
    symbolType: 'wild_fruit',
    status: 'flower_and_seed',
    filterKeywords: ['apr', 'एप्रिल']
  },
  {
    id: 5,
    nameMr: 'मे',
    nameEn: 'May',
    nameHi: 'मई',
    shortMr: 'मे',
    shortEn: 'May',
    shortHi: 'मई',
    seasonContextMr: 'अमलतास बहर, जांभूळ-तेंदू फळे व मान्सूनपूर्व तयारी',
    seasonContextHi: 'अमलतास पुष्पन, जामुन-तेंदू फल व मानसून तैयारी',
    seasonContextEn: 'Amaltas bloom, Jamun/Tendu fruiting & pre-monsoon prep',
    specialTagMr: 'उन्हाळी फळे',
    specialTagHi: 'ग्रीष्म फल',
    specialTagEn: 'Summer Fruit',
    symbolType: 'wild_fruit',
    status: 'flower_and_seed',
    filterKeywords: ['may', 'मे']
  },
  {
    id: 6,
    nameMr: 'जून',
    nameEn: 'June',
    nameHi: 'जून',
    shortMr: 'जून',
    shortEn: 'Jun',
    shortHi: 'जून',
    seasonContextMr: 'मान्सून आगमन — बियाणे पेरणी व जांभूळ फळ काळ',
    seasonContextHi: 'मानसून आगमन — बीज बुवाई व जामुन फल काल',
    seasonContextEn: 'Monsoon onset — seed sowing & Jamun fruiting',
    specialTagMr: 'मान्सून पेरणी',
    specialTagHi: 'मानसून बुवाई',
    specialTagEn: 'Monsoon Sow',
    symbolType: 'monsoon_sow',
    status: 'dormant',
    filterKeywords: ['jun', 'जून']
  },
  {
    id: 7,
    nameMr: 'जुलै',
    nameEn: 'July',
    nameHi: 'जुलाई',
    shortMr: 'जुलै',
    shortEn: 'Jul',
    shortHi: 'जुला',
    seasonContextMr: 'पावसाळी शाकीय वाढ, फुटवे व तण निर्मूलन मोहीम',
    seasonContextHi: 'मानसूनी वृद्धि, नए कल्ले व खरपतवार उन्मूलन',
    seasonContextEn: 'Monsoon tillering, early flowers & pre-flowering weed drive',
    specialTagMr: 'नवी पालवी',
    specialTagHi: 'नए अंकुर',
    specialTagEn: 'Fresh Shoots',
    symbolType: 'fresh_sprout',
    status: 'flower',
    filterKeywords: ['jul', 'जुलै']
  },
  {
    id: 8,
    nameMr: 'ऑगस्ट',
    nameEn: 'August',
    nameHi: 'अगस्त',
    shortMr: 'ऑग',
    shortEn: 'Aug',
    shortHi: 'अग',
    seasonContextMr: 'सुरुवातीचा फुलोरा (मारवेल, भुईगवत, रानमूग)',
    seasonContextHi: 'प्रारंभिक पुष्पन (मारवेल, लवग्रास, वनमूंग)',
    seasonContextEn: 'Early flowering (Marvel, Lovegrass, Wild Moong)',
    specialTagMr: 'गवत फुलोरा',
    specialTagHi: 'घास पुष्पन',
    specialTagEn: 'Grass Bloom',
    symbolType: 'peak_bloom',
    status: 'flower',
    filterKeywords: ['aug', 'ऑगस्ट']
  },
  {
    id: 9,
    nameMr: 'सप्टेंबर',
    nameEn: 'September',
    nameHi: 'सितंबर',
    shortMr: 'सप्टें',
    shortEn: 'Sep',
    shortHi: 'सितं',
    seasonContextMr: 'मुख्य फुलोरा व सुरुवातीची बियाणे पक्वता',
    seasonContextHi: 'मुख्य पुष्पन व प्रारंभिक बीज परिपक्वता',
    seasonContextEn: 'Peak grassland flowering & early seed set',
    specialTagMr: 'फूल + बीज',
    specialTagHi: 'फूल + बीज',
    specialTagEn: 'Bloom & Seed',
    symbolType: 'bloom_and_seed',
    status: 'flower_and_seed',
    filterKeywords: ['sept', 'sep', 'सप्टेंबर']
  },
  {
    id: 10,
    nameMr: 'ऑक्टोबर',
    nameEn: 'October',
    nameHi: 'अक्टूबर',
    shortMr: 'ऑक्टो',
    shortEn: 'Oct',
    shortHi: 'अक्टू',
    seasonContextMr: 'कुसळी व पवना बियाणे संकलन आणि आवळा फळ पर्व',
    seasonContextHi: 'कुसली व पवना बीज संग्रहण एवं आंवला फल पर्व',
    seasonContextEn: 'Kusal & Pawana seed peak + Amla fruiting onset',
    specialTagMr: 'बीज + आवळा',
    specialTagHi: 'बीज + आंवला',
    specialTagEn: 'Seed & Amla',
    symbolType: 'bloom_and_seed',
    status: 'flower_and_seed',
    filterKeywords: ['oct', 'ऑक्टोबर']
  },
  {
    id: 11,
    nameMr: 'नोव्हेंबर',
    nameEn: 'November',
    nameHi: 'नवंबर',
    shortMr: 'नोव्हे',
    shortEn: 'Nov',
    shortHi: 'नवं',
    seasonContextMr: 'मारवेल, अंजन, डोंगरी बियाणे संकलन व आवळा-बोर फळे',
    seasonContextHi: 'मारवेल, अंजन, डोंगरी बीज संग्रहण व आंवला-बेर फल',
    seasonContextEn: 'Prime Marvel, Anjan & Dongri seed harvest + Amla/Ber fruiting',
    specialTagMr: 'मुख्य बीज कापणी',
    specialTagHi: 'मुख्य बीज संग्रह',
    specialTagEn: 'Peak Harvest',
    symbolType: 'seed_harvest',
    status: 'seed',
    filterKeywords: ['nov', 'नोव्हेंबर']
  },
  {
    id: 12,
    nameMr: 'डिसेंबर',
    nameEn: 'December',
    nameHi: 'दिसंबर',
    shortMr: 'डिसें',
    shortEn: 'Dec',
    shortHi: 'दिसं',
    seasonContextMr: 'उशिराचे गवत बियाणे संकलन व हिवाळी फळवृक्ष हंगाम',
    seasonContextHi: 'देरी से घास बीज संग्रहण व शीतकालीन फल मौसम',
    seasonContextEn: 'Late seed harvest (Gondwel, Baru) & winter fruiting trees',
    specialTagMr: 'हिवाळी बीज',
    specialTagHi: 'शीत बीज संग्रह',
    specialTagEn: 'Winter Seed',
    symbolType: 'seed_harvest',
    status: 'seed',
    filterKeywords: ['dec', 'डिसेंबर']
  }
];

const MONTH_TOKEN_TO_NUM: Record<string, number> = {
  jan: 1, january: 1, जानेवारी: 1,
  feb: 2, february: 2, फेब्रुवारी: 2,
  mar: 3, march: 3, मार्च: 3,
  apr: 4, april: 4, एप्रिल: 4,
  may: 5, मे: 5,
  jun: 6, june: 6, जून: 6,
  jul: 7, july: 7, जुलै: 7,
  aug: 8, august: 8, ऑगस्ट: 8,
  sep: 9, sept: 9, september: 9, सप्टेंबर: 9,
  oct: 10, october: 10, ऑक्टोबर: 10,
  nov: 11, november: 11, नोव्हेंबर: 11,
  dec: 12, december: 12, डिसेंबर: 12
};

function isMonthInsideRanges(text: string, targetMonth: number): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  const rangeRegex =
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*(?:to|–|-|ते|से)\s*(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/gi;

  let m: RegExpExecArray | null;
  while ((m = rangeRegex.exec(lower)) !== null) {
    const start = MONTH_TOKEN_TO_NUM[m[1].toLowerCase()];
    const end = MONTH_TOKEN_TO_NUM[m[2].toLowerCase()];
    if (!start || !end) continue;
    if (start <= end) {
      if (targetMonth >= start && targetMonth <= end) return true;
    } else {
      // Wrap-around window like Nov to Feb
      if (targetMonth >= start || targetMonth <= end) return true;
    }
  }
  return false;
}

/**
 * Exact shared month-matching predicate used by BOTH SpeciesList and HomeHubView.
 * Synchronized with getFloweringMonthNumbers & getSeedHarvestMonthNumbers across all 364 species.
 */
export function matchesSpeciesMonth(sp: GrassSpecies, monthId: number): boolean {
  const flowMonths = getFloweringMonthNumbers(sp);
  const seedMonths = getSeedHarvestMonthNumbers(sp);
  return flowMonths.includes(monthId) || seedMonths.includes(monthId);
}

export type SeasonalPhaseTag = 'flowering' | 'fruiting' | 'both';

export interface SeasonalSpeciesHighlight {
  species: GrassSpecies;
  phase: SeasonalPhaseTag;
  phaseLabelMr: string;
  phaseLabelHi: string;
  phaseLabelEn: string;
  category: 'grass' | 'tree' | 'medicinal' | 'legume' | 'weed';
}

function detectCategory(sp: GrassSpecies): 'grass' | 'tree' | 'medicinal' | 'legume' | 'weed' {
  if (sp.plantType === 'tree') return 'tree';
  if (sp.plantType === 'medicinal') return 'medicinal';
  if (sp.plantType === 'weed') return 'weed';
  if (sp.plantType === 'legume' || (sp.family || '').toLowerCase().includes('fab')) return 'legume';
  return 'grass';
}

export function classifySeasonalPhase(sp: GrassSpecies, monthId: number): SeasonalPhaseTag {
  const flowMonths = getFloweringMonthNumbers(sp);
  const seedMonths = getSeedHarvestMonthNumbers(sp);

  const inFlow = flowMonths.includes(monthId);
  const inSeed = seedMonths.includes(monthId);

  if (inFlow && inSeed) return 'both';
  if (inSeed) return 'fruiting';
  return 'flowering';
}

export interface SeasonalDigest {
  month: MonthInfo;
  allMatches: SeasonalSpeciesHighlight[];
  floweringCount: number;
  fruitingCount: number;
  featured: SeasonalSpeciesHighlight[];
}

/**
 * Produces a balanced, Pench-local-first seasonal digest for the given month,
 * highlighting active flowering & fruiting/seeding species across trees, grasses, legumes & medicinal plants.
 */
export function buildSeasonalDigest(species: GrassSpecies[], monthId: number): SeasonalDigest {
  const month = MONTHS_DATA.find((m) => m.id === monthId) || MONTHS_DATA[10];

  const matched = species
    .filter((sp) => sp.plantType !== 'weed' && matchesSpeciesMonth(sp, monthId))
    .map((sp): SeasonalSpeciesHighlight => {
      const category = detectCategory(sp);
      const phase = classifySeasonalPhase(sp, monthId);
      const isTree = category === 'tree';

      const phaseLabelMr =
        phase === 'both'
          ? isTree
            ? 'फुलोरा व फळे'
            : 'फुलोरा व बियाणे'
          : phase === 'fruiting'
          ? isTree
            ? 'फळधारणा हंगाम'
            : 'बियाणे संकलन'
          : 'सक्रिय फुलोरा';

      const phaseLabelHi =
        phase === 'both'
          ? isTree
            ? 'पुष्पन व फल'
            : 'पुष्पन व बीज'
          : phase === 'fruiting'
          ? isTree
            ? 'फलन मौसम'
            : 'बीज संग्रहण'
          : 'सक्रिय पुष्पन';

      const phaseLabelEn =
        phase === 'both'
          ? isTree
            ? 'Flowering & Fruiting'
            : 'Flowering & Seeding'
          : phase === 'fruiting'
          ? isTree
            ? 'Fruiting Season'
            : 'Seed Harvest'
          : 'In Bloom';

      return {
        species: sp,
        phase,
        phaseLabelMr,
        phaseLabelHi,
        phaseLabelEn,
        category
      };
    })
    .sort((a, b) => {
      const aPench = isPenchLocalSpecies(a.species) ? 1 : 0;
      const bPench = isPenchLocalSpecies(b.species) ? 1 : 0;
      if (aPench !== bPench) return bPench - aPench;
      return calculateBotanicalImportance(b.species) - calculateBotanicalImportance(a.species);
    });

  const floweringCount = matched.filter((m) => m.phase === 'flowering' || m.phase === 'both').length;
  const fruitingCount = matched.filter((m) => m.phase === 'fruiting' || m.phase === 'both').length;

  // Build a balanced featured showcase (mix of Trees + Grasses + Legumes/Medicinal)
  const trees = matched.filter((m) => m.category === 'tree').slice(0, 4);
  const grasses = matched.filter((m) => m.category === 'grass').slice(0, 5);
  const others = matched.filter((m) => m.category === 'legume' || m.category === 'medicinal').slice(0, 3);

  const featured: SeasonalSpeciesHighlight[] = [];
  const seen = new Set<string>();
  const interleave = [trees, grasses, others];
  for (let round = 0; round < 5; round++) {
    for (const bucket of interleave) {
      const item = bucket[round];
      if (item && !seen.has(item.species.id)) {
        seen.add(item.species.id);
        featured.push(item);
      }
    }
  }
  for (const item of matched) {
    if (featured.length >= 12) break;
    if (!seen.has(item.species.id)) {
      seen.add(item.species.id);
      featured.push(item);
    }
  }

  return {
    month,
    allMatches: matched,
    floweringCount,
    fruitingCount,
    featured
  };
}

export function getMonthName(monthId: number, lang: Language): string {
  const m = MONTHS_DATA.find((x) => x.id === monthId);
  if (!m) return '';
  return lang === 'mr' ? m.nameMr : lang === 'hi' ? m.nameHi : m.nameEn;
}
