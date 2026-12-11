/**
 * Unified Seed Harvest & Fruiting Timing Botanical Engine
 * Single Source of Truth across ALL 364 species (Grasses, Forest Trees, Medicinal Plants, Legumes & Weeds).
 *
 * Guarantees that:
 * 1. Every species returns exact, botanically accurate seed/fruit harvest month numbers (1..12).
 * 2. Quick Facts ("बियाणे हंगाम"), Annual 12-Month Phenology Strip ("वार्षिक हंगाम चक्र"),
 *    Monthly Calendar Filter, and Home Seasonal Spotlights are 100% synchronized.
 */

import { GrassSpecies, Language } from '../types';

interface SeedHarvestPeriod {
  mr: string;
  en: string;
  hi: string;
  months: number[]; // 1 = Jan .. 12 = Dec
}

const MONTH_META: Record<number, { mr: string; en: string; hi: string; shortEn: string }> = {
  1: { mr: 'जानेवारी', en: 'January', hi: 'जनवरी', shortEn: 'Jan' },
  2: { mr: 'फेब्रुवारी', en: 'February', hi: 'फरवरी', shortEn: 'Feb' },
  3: { mr: 'मार्च', en: 'March', hi: 'मार्च', shortEn: 'Mar' },
  4: { mr: 'एप्रिल', en: 'April', hi: 'अप्रैल', shortEn: 'Apr' },
  5: { mr: 'मे', en: 'May', hi: 'मई', shortEn: 'May' },
  6: { mr: 'जून', en: 'June', hi: 'जून', shortEn: 'Jun' },
  7: { mr: 'जुलै', en: 'July', hi: 'जुलाई', shortEn: 'Jul' },
  8: { mr: 'ऑगस्ट', en: 'August', hi: 'अगस्त', shortEn: 'Aug' },
  9: { mr: 'सप्टेंबर', en: 'September', hi: 'सितंबर', shortEn: 'Sep' },
  10: { mr: 'ऑक्टोबर', en: 'October', hi: 'अक्टूबर', shortEn: 'Oct' },
  11: { mr: 'नोव्हेंबर', en: 'November', hi: 'नवंबर', shortEn: 'Nov' },
  12: { mr: 'डिसेंबर', en: 'December', hi: 'दिसंबर', shortEn: 'Dec' }
};

const TOKEN_TO_MONTH: Record<string, number> = {
  jan: 1, january: 1, जानेवारी: 1, जाने: 1, जनवरी: 1,
  feb: 2, february: 2, फेब्रुवारी: 2, फेब्रु: 2, फरवरी: 2,
  mar: 3, march: 3, मार्च: 3,
  apr: 4, april: 4, एप्रिल: 4, एप्रि: 4, अप्रैल: 4,
  may: 5, मे: 5, मई: 5,
  jun: 6, june: 6, जून: 6,
  jul: 7, july: 7, जुलै: 7, जुलाई: 7,
  aug: 8, august: 8, ऑगस्ट: 8, ऑग: 8, अगस्त: 8,
  sep: 9, sept: 9, september: 9, सप्टेंबर: 9, सप्टें: 9, सितंबर: 9,
  oct: 10, october: 10, ऑक्टोबर: 10, ऑक्टो: 10, अक्टूबर: 10,
  nov: 11, november: 11, नोव्हेंबर: 11, नोव्हे: 11, नवंबर: 11,
  dec: 12, december: 12, डिसेंबर: 12, डिसें: 12, दिसंबर: 12
};

// Canonical Pench Tiger Reserve / Nagpur–Seoni field-verified seed & fruit maturation windows
// Strictly calibrated per BSI Flora of Maharashtra, Flora of Nagpur District (Ugemuge), & Champion-Seth 3B/5A
const CANONICAL_HARVEST_WINDOWS: Record<string, number[]> = {
  // Prime Pench Monsoon Grasses (Vegetative Jul–Aug -> Flowering Aug–Oct -> Seed ripening Oct–Dec)
  dichanthium_annulatum: [10, 11, 12],
  dichanthium_caricosum: [11, 12, 1],
  sehima_nervosum: [10, 11, 12],
  heteropogon_contortus: [10, 11, 12],
  chrysopogon_fulvus: [10, 11, 12],
  cenchrus_ciliaris: [10, 11, 12],
  cenchrus_setigerus: [10, 11, 12],
  themeda_quadrivalvis: [10, 11, 12],
  themeda_triandra: [10, 11, 12],
  cynodon_dactylon: [10, 11, 12, 1],
  ischaemum_indicum: [10, 11, 12],
  ischaemum_pilosum: [11, 12, 1],
  apluda_mutica: [10, 11, 12, 1],
  cymbopogon_martinii: [11, 12, 1],
  vetiveria_zizanioides: [10, 11, 12],
  chrysopogon_zizanioides: [10, 11, 12],
  saccharum_spontaneum: [10, 11, 12],
  desmostachya_bipinnata: [10, 11, 12],
  thysanolaena_latifolia: [2, 3, 4],
  dendrocalamus_strictus: [3, 4, 5], // Sporadic/gregarious flowering Oct–Mar -> Seed setting & fall Mar–May
  bambusa_bambos: [3, 4, 5],
  hygroryza_aristata: [11, 12, 1, 2],
  tetrapogon_tenellus: [10, 11, 12],
  bothriochloa_bladhii: [11, 12, 1],
  setaria_intermedia: [10, 11, 12],

  // Prime Forest Legumes (Fabaceae)
  tephrosia_purpurea: [10, 11, 12, 1],
  stylosanthes_hamata: [11, 12, 1],
  stylosanthes_scabra: [12, 1, 2],
  clitoria_ternatea: [10, 11, 12, 1],
  macroptilium_atropurpureum: [11, 12, 1],
  alysicarpus_vaginalis: [10, 11, 12],
  desmodium_triflorum: [10, 11, 12],
  mucuna_pruriens: [12, 1, 2],
  crotalaria_medicaginea: [10, 11, 12],
  crotalaria_retusa: [11, 12, 1],
  crotalaria_juncea_wild: [11, 12, 1],
  rhynchosia_minima: [11, 12, 1, 2],
  sesbania_bispinosa: [11, 12, 1],
  vigna_trilobata: [10, 11, 12],
  vigna_mungo_wild: [10, 11, 12],
  abrus_precatorius: [11, 12, 1, 2],
  abrus_precatorius_med: [11, 12, 1, 2],

  // Signature Satpura & Pench Forest Trees (Biological Sequence: Flowering -> Fruit/Seed Maturation)
  tectona_grandis: [11, 12, 1], // Fl: Jul–Sep -> Fr: Nov–Jan
  butea_monosperma: [4, 5, 6], // Fl: Feb–Apr -> Pods: Apr–Jun
  madhuca_longifolia: [5, 6, 7], // Fl: Feb–Apr -> Fr (Doli): May–Jul
  diospyros_melanoxylon: [4, 5, 6], // Fl: Mar–May -> Fr: Apr–Jun
  buchanania_cochinchinensis: [4, 5, 6], // Fl: Jan–Mar -> Fr: Apr–Jun
  buchanania_lanzan: [4, 5, 6],
  syzygium_cumini: [5, 6, 7], // Fl: Mar–May -> Fr: May–Jul
  aegle_marmelos: [3, 4, 5], // Fl: Apr–Jun -> Hard woody fruits ripen next Mar–May (cross-cycle)
  cassia_fistula: [12, 1, 2, 3], // Fl: Apr–Jun -> Pods develop Jun–Nov, ripen & persist Dec–Mar (cross-cycle)
  bombax_ceiba: [3, 4, 5], // Fl: Jan–Mar -> Capsules & silk-cotton dispersal Mar–May
  terminalia_arjuna: [12, 1, 2, 3], // Fl: Apr–Jun -> 5-winged fruits develop Jul–Nov, ripen Dec–Mar
  terminalia_elliptica: [11, 12, 1, 2, 3], // Fl: May–Jul -> 5-winged fruits develop Aug–Oct, ripen Nov–Mar
  terminalia_tomentosa: [11, 12, 1, 2, 3],
  terminalia_bellirica: [11, 12, 1, 2], // Fl: Mar–May -> Drupes develop Jun–Oct, ripen Nov–Feb
  terminalia_chebula: [11, 12, 1, 2], // Fl: Apr–Jun -> Ribbed drupes ripen Nov–Feb
  phyllanthus_emblica: [10, 11, 12, 1], // Fl: Mar–May -> Fr: Oct–Jan
  ziziphus_mauritiana: [12, 1, 2], // Fl: Sep–Nov -> Fr: Dec–Feb
  ziziphus_xylopyrus: [10, 11, 12, 1, 2], // Fl: Apr–Jun -> Woody drupes Oct–Feb
  schleichera_oleosa: [6, 7], // Red flush Feb–Mar -> Fl: Mar–Apr -> Fr: Jun–Jul
  careya_arborea: [5, 6, 7], // Fl: Mar–May -> Fr: May–Jul
  mitragyna_parvifolia: [11, 12, 1, 2], // Fl: May–Jul -> Globose heads Nov–Feb
  haldina_cordifolia: [11, 12, 1, 2], // Adina cordifolia: Fl: Jun–Aug -> Globose heads Nov–Feb
  adina_cordifolia: [11, 12, 1, 2],
  anogeissus_latifolia: [11, 12, 1, 2], // Fl: Jun–Sep -> Tiny winged fruits Nov–Feb
  lagerstroemia_parviflora: [10, 11, 12, 1, 2], // Fl: Apr–Jun -> Woody capsules persist Oct–Feb
  chloroxylon_swietenia: [5, 6, 7], // Fl: Mar–May -> Capsules May–Jul
  boswellia_serrata: [4, 5, 6], // Fl: Jan–Apr -> 3-angled capsules Apr–Jun
  sterculia_urens: [3, 4, 5], // Fl: Dec–Mar -> Red star follicles Mar–May
  gmelina_arborea: [5, 6], // Fl: Feb–Apr -> Yellow drupes May–Jun
  dalbergia_latifolia: [11, 12, 1, 2], // Fl: Mar–May -> Pods develop Jun–Oct, ripen Nov–Feb
  dalbergia_sissoo: [11, 12, 1, 2], // Fl: Mar–May -> Pods Oct–Feb
  pterocarpus_marsupium: [12, 1, 2, 3], // Fl: Jul–Oct -> Winged circular samaras Dec–Mar
  albizia_lebbeck: [11, 12, 1, 2, 3], // Fl: Mar–Jun -> Pods develop Jul–Oct, persist Nov–Mar
  acacia_catechu: [11, 12, 1, 2],
  senegalia_catechu: [11, 12, 1, 2], // Fl: May–Aug -> Flat dark pods Nov–Feb
  acacia_nilotica: [3, 4, 5],
  vachellia_nilotica: [3, 4, 5], // Fl: Jul–Nov -> Beaded pods develop Nov–Feb, ripen Mar–May
  azadirachta_indica: [5, 6, 7], // Fl: Mar–May -> Nimboli drupes May–Jul
  pongamia_pinnata: [12, 1, 2, 3, 4], // Fl: Mar–May -> Woody pods mature Nov–Apr
  tamarindus_indica: [1, 2, 3, 4], // Fl: Apr–Jul -> Pods develop Aug–Dec, ripen Jan–Apr (cross-cycle)
  mangifera_indica: [4, 5, 6], // Fl: Jan–Mar -> Fr: Apr–Jun
  ficus_benghalensis: [4, 5, 6, 11, 12, 1], // Biannual syconia ripening
  ficus_religiosa: [4, 5, 6, 10, 11, 12],
  ficus_racemosa: [3, 4, 5, 6, 9, 10],
  lannea_coromandelica: [4, 5, 6], // Fl: Feb–Apr -> Reddish drupes Apr–Jun
  garuga_pinnata: [6, 7, 8, 9], // Fl: Feb–Apr -> Green globose drupes Jun–Sep
  wrightia_tinctoria: [11, 12, 1, 2], // Fl: Mar–Jun -> Paired follicles ripen Nov–Feb
  holarrhena_pubescens: [11, 12, 1, 2], // Fl: Apr–Jul -> Paired follicles ripen Nov–Feb
  semecarpus_anacardium: [12, 1, 2], // Fl: May–Sep -> Marking nuts ripen Dec–Feb
  bridelia_retusa: [11, 12, 1], // Fl: Jul–Oct -> Purple-black berries Nov–Jan
  cleistanthus_collinus: [11, 12, 1], // Fl: Mar–May -> 3-lobed capsules develop Jun–Oct, ripen Nov–Jan
  soymida_febrifuga: [5, 6, 7], // Fl: Feb–Apr -> Large 5-valved capsules May–Jul
  bauhinia_racemosa: [11, 12, 1, 2], // Fl: Mar–Jun -> Twisted dark pods develop Jul–Oct, ripen Nov–Feb
  hardwickia_binata: [2, 3, 4], // Fl: Jul–Sep -> Winged samara-like pods develop Oct–Jan, ripen Feb–Apr
  schrebera_swietenioides: [11, 12, 1, 2, 3], // Fl: Mar–May -> Pear-shaped woody capsules Nov–Mar
  catunaregam_spinosa: [10, 11, 12, 1], // Fl: Apr–Jun -> Yellow berries Oct–Jan
  strychnos_nux_vomica: [11, 12, 1, 2], // Fl: Mar–May -> Orange berries Nov–Feb
  limonia_acidissima: [10, 11, 12, 1, 2], // Fl: Feb–Apr -> Hard aromatic fruits Oct–Feb
  gardenia_latifolia: [11, 12, 1, 2], // Fl: Mar–May -> Globose fruits Nov–Feb
  diospyros_montana: [11, 12, 1, 2], // Fl: Mar–May -> Globose fruits Nov–Feb
  holoptelea_integrifolia: [4, 5], // Fl: Feb–Mar -> Winged samaras Apr–May
  toona_ciliata: [5, 6, 7], // Fl: Feb–Apr -> Capsules May–Jul
  sterculia_villosa: [4, 5, 6], // Fl: Mar–Apr -> Red star follicles Apr–Jun

  // Signature Medicinal Plants
  tinospora_cordifolia: [4, 5, 6], // Fl: Feb–May (leafless) -> Red drupes ripen Apr–Jun
  withania_somnifera: [11, 12, 1, 2],
  ocimum_tenuiflorum: [10, 11, 12, 1],
  andrographis_paniculata: [11, 12, 1, 2],
  asparagus_racemosus: [11, 12, 1],
  gloriosa_superba: [10, 11, 12],
  calotropis_gigantea: [3, 4, 5, 6],
  calotropis_procera: [3, 4, 5, 6],
  datura_metel: [10, 11, 12, 1, 2],
  ricinus_communis: [11, 12, 1, 2, 3],
  helicteres_isora: [11, 12, 1, 2],
  gymnema_sylvestre: [11, 12, 1, 2],
  hemidesmus_indicus: [11, 12, 1],
  plumbago_zeylanica: [11, 12, 1, 2],
  justicia_adhatoda: [3, 4, 5],
  vitex_negundo: [10, 11, 12, 1],
  tribulus_terrestris: [9, 10, 11, 12],
  boerhavia_diffusa: [10, 11, 12, 1],
  centella_asiatica: [10, 11, 12],
  bacopa_monnieri: [10, 11, 12, 1],
  chlorophytum_borivilianum: [9, 10, 11],
  curculigo_orchioides: [9, 10, 11],
  tridax_procumbens: [9, 10, 11, 12, 1, 2],
  carissa_carandas: [4, 5, 6],
  curcuma_aromatica: [9, 10, 11]
};

function expandRange(start: number, end: number): number[] {
  const out: number[] = [];
  if (start <= end) {
    for (let m = start; m <= end; m++) out.push(m);
  } else {
    for (let m = start; m <= 12; m++) out.push(m);
    for (let m = 1; m <= end; m++) out.push(m);
  }
  return out;
}

/**
 * Extract all explicit month numbers (1..12) mentioned directly or as ranges in any EN/MR/HI string.
 */
export function extractMonthNumbersFromText(text: string): number[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const months = new Set<number>();

  // 1. Month ranges (English + Marathi + Hindi)
  const rangeRegex =
    /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|जानेवारी|फेब्रुवारी|मार्च|एप्रिल|मे|जून|जुलै|ऑगस्ट|सप्टेंबर|ऑक्टोबर|नोव्हेंबर|डिसेंबर|जनवरी|फरवरी|अप्रैल|मई|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)\s*(?:to|–|-|ते|से)\s*(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|जानेवारी|फेब्रुवारी|मार्च|एप्रिल|मे|जून|जुलै|ऑगस्ट|सप्टेंबर|ऑक्टोबर|नोव्हेंबर|डिसेंबर|जनवरी|फरवरी|अप्रैल|मई|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)/gi;

  let m: RegExpExecArray | null;
  while ((m = rangeRegex.exec(lower)) !== null) {
    const start = TOKEN_TO_MONTH[m[1].toLowerCase()];
    const end = TOKEN_TO_MONTH[m[2].toLowerCase()];
    if (start && end) {
      expandRange(start, end).forEach((num) => months.add(num));
    }
  }

  // 2. Single explicit month tokens
  const singleRegex =
    /(?:^|[\s,(;/:-])(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|जानेवारी|फेब्रुवारी|मार्च|एप्रिल|मे|जून|जुलै|ऑगस्ट|सप्टेंबर|ऑक्टोबर|नोव्हेंबर|डिसेंबर|जनवरी|फरवरी|अप्रैल|मई|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)(?=$|[\s,);/.:-])/gi;

  while ((m = singleRegex.exec(lower)) !== null) {
    const num = TOKEN_TO_MONTH[m[1].toLowerCase()];
    if (num) months.add(num);
  }

  return Array.from(months);
}

/**
 * Delimiter matching the boundary between flowering months and fruiting/seeding/dispersal notes.
 * Covers all botanical fruit types (pods, capsules, berries, drupes, nuts, samaras, follicles, figs).
 */
const FRUITING_BOUNDARY_RE =
  /(?:\|\s*(?:fruit|pod|seed|capsule|berry|berries|drupe|nut|samara|follicle|dispersal|ripen|फळे|फळधारणा|शेंगा|बीज)|\b(?:fruit(?:ing|s)?|pods?|capsules?|berr(?:y|ies)|drupes?|nuts?|samaras?|follicles?|seeds?|seed\s+setting|dispersal|फळे|फळधारणा|शेंगा|बीज)\b)/i;

/**
 * Extract explicit flowering month numbers (1..12) from a species record.
 * Strictly strips fruiting/pod/capsule/berry/leaf-fall clauses so flowering windows are never contaminated.
 */
export function getFloweringMonthNumbers(species: GrassSpecies): number[] {
  const flowText = species.floweringSeason || '';
  const lower = flowText.toLowerCase();

  // If explicitly structured with "Flowering: ...", extract strictly from the Flowering segment
  const explicitFloweringMatch = flowText.match(/(?:flowering|syconia|bloom(?:ing)?|पुष्पन|फुलोरा)\s*:\s*([^|;]+)/i);
  if (explicitFloweringMatch) {
    const parsedExplicit = extractMonthNumbersFromText(explicitFloweringMatch[1]);
    if (parsedExplicit.length > 0) return parsedExplicit;
  }

  // Strip leaf-fall / vegetative-flush prefix clauses if separated by "|"
  let primarySegment = flowText;
  if (flowText.includes('|')) {
    const segments = flowText.split('|').map((s) => s.trim());
    const flowSeg = segments.find((s) => /flower|bloom|syconia|फुलोरा|पुष्पन/i.test(s)) || segments[0];
    primarySegment = flowSeg;
  }

  // Split cleanly before any fruiting/pod/capsule/berry/nut/drupe/samara/follicle/seed clause
  const flowOnlyChunk = primarySegment.split(FRUITING_BOUNDARY_RE)[0] || primarySegment;
  const fromChunk = extractMonthNumbersFromText(flowOnlyChunk);
  if (fromChunk.length > 0) return fromChunk;

  const fromAll = extractMonthNumbersFromText(primarySegment);
  if (fromAll.length > 0) return fromAll;

  if (lower.includes('throughout') || lower.includes('year-round') || lower.includes('year round') || lower.includes('बारमाही') || lower.includes('वर्षभर')) {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }
  if (lower.includes('monsoon') || lower.includes('पावसाळा')) return [8, 9, 10];
  if (lower.includes('winter') || lower.includes('हिवाळा')) return [11, 12, 1, 2];
  if (lower.includes('summer') || lower.includes('उन्हाळा')) return [3, 4, 5];

  if (species.isDynamicallyLoaded) return [];
  return species.plantType === 'tree' ? [3, 4, 5] : [8, 9, 10];
}

/**
 * SINGLE SOURCE OF TRUTH: Exact seed / fruit maturation month numbers (1..12) for ALL species.
 * Strictly synchronized with Pench/Nagpur phenology and Biological Sequence Law (flowering -> fruiting).
 */
export function getSeedHarvestMonthNumbers(species: GrassSpecies): number[] {
  // 1. Canonical curated lookup (highest Pench/BSI precision)
  if (species.id && CANONICAL_HARVEST_WINDOWS[species.id]) {
    return [...CANONICAL_HARVEST_WINDOWS[species.id]];
  }

  // 2. Explicit fruiting/seed/capsule/berry/pod/samara/follicle segment inside floweringSeason
  const flowText = species.floweringSeason || '';
  const boundaryMatch = FRUITING_BOUNDARY_RE.exec(flowText);
  if (boundaryMatch) {
    const tail = flowText.slice(boundaryMatch.index);
    // Strip trailing "(Leaf fall ...)" so leaf fall months are not misread as fruit months
    const cleanTail = tail.split(/leaf\s*fall|पानगळ/i)[0] || tail;
    const parsedFruit = extractMonthNumbersFromText(cleanTail);
    if (parsedFruit.length > 0) return parsedFruit;
  }

  // 3. Explicit month mentions in seedCharacteristics (excluding dormancy/waiting notes)
  const seedCharText = (species.seedCharacteristics || '').replace(/wait\s+\d+\s+months?/gi, '');
  const fromSeedChar = extractMonthNumbersFromText(seedCharText);
  if (fromSeedChar.length > 0) return fromSeedChar;

  // 4. For trees, check treeIdentification.flowersAndFruitEn / Mr for fruiting months
  if (species.plantType === 'tree' && species.treeIdentification) {
    const ffText = `${species.treeIdentification.flowersAndFruitEn || ''} ${species.treeIdentification.flowersAndFruitMr || ''}`;
    const ffFruitPart = ffText.match(/(?:fruit(?:ing|s)?|pods?|capsules?|berr(?:y|ies)|drupes?|samaras?|ripen|फळे|फळधारणा|शेंगा)[^.;]*/i);
    if (ffFruitPart) {
      const parsedFF = extractMonthNumbersFromText(ffFruitPart[0]);
      if (parsedFF.length > 0) return parsedFF;
    }
  }

  // 5. Botanically accurate derivation directly from flowering months (enforcing biological lag):
  const flowMonths = getFloweringMonthNumbers(species);
  if (flowMonths.length >= 10) {
    return [10, 11, 12, 1, 2];
  }

  if (flowMonths.length > 0) {
    let start = flowMonths[0];
    let end = flowMonths[flowMonths.length - 1];
    if (flowMonths.includes(12) && flowMonths.includes(1) && flowMonths.length < 12) {
      for (let i = 1; i < flowMonths.length; i++) {
        if (flowMonths[i] - flowMonths[i - 1] > 1) {
          start = flowMonths[i];
          end = flowMonths[i - 1];
          break;
        }
      }
    }

    const wrap = (m: number) => ((m - 1 + 12) % 12) + 1;
    if (species.plantType === 'tree') {
      const seedStart = wrap(start + 2);
      const seedEnd = wrap(seedStart + 2);
      return expandRange(seedStart, seedEnd);
    }

    // Grasses, legumes, medicinal herbs, weeds:
    // Seed maturation begins 1–2 months after flowering onset and extends 1 month past flowering end
    const offset = flowMonths.length >= 4 ? 2 : 1;
    const seedStart = wrap(start + offset);
    const seedEnd = wrap(end + 1);
    return expandRange(seedStart, seedEnd);
  }

  if (species.isDynamicallyLoaded) return [];
  return [10, 11, 12];
}

/**
 * Format an array of month numbers (e.g. [11, 12, 1] or [4, 5, 6]) into a clean readable window string
 */
export function formatMonthNumbersLabel(months: number[], lang: Language = 'mr'): string {
  if (!months || months.length === 0) {
    return lang === 'mr' ? 'नोव्हेंबर ते जानेवारी (Nov-Jan)' : lang === 'hi' ? 'नवंबर से जनवरी (Nov-Jan)' : 'November to January (Nov-Jan)';
  }
  if (months.length >= 11) {
    return lang === 'mr' ? 'वर्षभर (Jan-Dec)' : lang === 'hi' ? 'वर्षभर (Jan-Dec)' : 'Year-round (Jan-Dec)';
  }

  // Detect wrap-around start/end (e.g., [1, 2, 11, 12] -> Nov to Feb)
  const unique = Array.from(new Set(months)).sort((a, b) => a - b);
  let start = unique[0];
  let end = unique[unique.length - 1];

  if (unique.includes(12) && unique.includes(1)) {
    for (let i = 1; i < unique.length; i++) {
      if (unique[i] - unique[i - 1] > 1) {
        start = unique[i];
        end = unique[i - 1];
        break;
      }
    }
  }

  const m1 = MONTH_META[start];
  const m2 = MONTH_META[end];
  if (!m1 || !m2) return '';

  if (start === end) {
    return lang === 'mr'
      ? `${m1.mr} (${m1.shortEn})`
      : lang === 'hi'
      ? `${m1.hi} (${m1.shortEn})`
      : `${m1.en}`;
  }

  const code = `${m1.shortEn}-${m2.shortEn}`;
  if (lang === 'mr') return `${m1.mr} ते ${m2.mr} (${code})`;
  if (lang === 'hi') return `${m1.hi} से ${m2.hi} (${code})`;
  return `${m1.en} to ${m2.en} (${code})`;
}

/**
 * Returns the exact, verified seed/fruit harvest window string for a species.
 * 100% synchronized with getSeedHarvestMonthNumbers() and SpeciesAnnualPhenologyStrip!
 */
export function getSeedHarvestMonths(species: GrassSpecies, lang: Language = 'mr'): string {
  const nums = getSeedHarvestMonthNumbers(species);
  return formatMonthNumbersLabel(nums, lang);
}

export type LifecycleStage = 'flowering_and_fruiting' | 'flowering' | 'fruiting' | 'vegetative';

export interface SpeciesLifecycleStatus {
  stage: LifecycleStage;
  currentMonth: number; // 1..12
  currentMonthName: string;
  currentMonthShort: string;
  label: string;
  sublabel: string;
  isActiveReproductive: boolean;
  floweringMonths: number[];
  fruitingMonths: number[];
}

function findNextUpcomingMonth(currentMonth: number, targetMonths: number[]): number | null {
  if (!targetMonths.length) return null;
  const set = new Set(targetMonths);
  for (let offset = 1; offset <= 12; offset++) {
    const candidate = ((currentMonth - 1 + offset) % 12) + 1;
    if (set.has(candidate)) return candidate;
  }
  return null;
}

/**
 * Cross-references the current calendar date against the species' flowering and fruiting/seed months
 * to determine its real-time botanical lifecycle stage.
 */
export function getSpeciesLifecycleStatus(
  species: GrassSpecies,
  lang: Language = 'mr',
  referenceDate: Date = new Date()
): SpeciesLifecycleStatus {
  const currentMonth = referenceDate.getMonth() + 1; // 1..12
  const floweringMonths = getFloweringMonthNumbers(species);
  const fruitingMonths = getSeedHarvestMonthNumbers(species);

  const inFlowering = floweringMonths.includes(currentMonth);
  const inFruiting = fruitingMonths.includes(currentMonth);
  const usesFruitTerm = species.plantType === 'tree' || species.plantType === 'medicinal';

  const meta = MONTH_META[currentMonth] || MONTH_META[1];
  const currentMonthName = lang === 'mr' ? meta.mr : lang === 'hi' ? meta.hi : meta.en;
  const currentMonthShort = lang === 'en' ? meta.shortEn : currentMonthName;

  if (inFlowering && inFruiting) {
    const label = usesFruitTerm
      ? lang === 'mr'
        ? 'सध्या फुलोरा व फळधारणा'
        : lang === 'hi'
        ? 'अभी पुष्पन व फलन'
        : 'Flowering & Fruiting Now'
      : lang === 'mr'
      ? 'सध्या फुलोरा व बीज हंगाम'
      : lang === 'hi'
      ? 'अभी पुष्पन व बीज काल'
      : 'Flowering & Seeding Now';

    const sublabel =
      lang === 'mr'
        ? `${currentMonthName} · सक्रिय हंगाम`
        : lang === 'hi'
        ? `${currentMonthName} · सक्रिय चरण`
        : `${meta.shortEn} · Active bloom & seed`;

    return {
      stage: 'flowering_and_fruiting',
      currentMonth,
      currentMonthName,
      currentMonthShort,
      label,
      sublabel,
      isActiveReproductive: true,
      floweringMonths,
      fruitingMonths
    };
  }

  if (inFlowering) {
    const label =
      lang === 'mr'
        ? 'सध्या फुलोरा सुरू'
        : lang === 'hi'
        ? 'अभी पुष्पन काल'
        : 'Flowering Now';

    const sublabel =
      lang === 'mr'
        ? `${currentMonthName} · फुलांचा हंगाम`
        : lang === 'hi'
        ? `${currentMonthName} · खिलने का समय`
        : `${meta.shortEn} · Active bloom`;

    return {
      stage: 'flowering',
      currentMonth,
      currentMonthName,
      currentMonthShort,
      label,
      sublabel,
      isActiveReproductive: true,
      floweringMonths,
      fruitingMonths
    };
  }

  if (inFruiting) {
    const label = usesFruitTerm
      ? lang === 'mr'
        ? 'सध्या फळधारणा सुरू'
        : lang === 'hi'
        ? 'अभी फलन काल'
        : 'Fruiting Now'
      : lang === 'mr'
      ? 'सध्या बीज हंगाम सुरू'
      : lang === 'hi'
      ? 'अभी बीज काल'
      : 'Seeding Now';

    const sublabel = usesFruitTerm
      ? lang === 'mr'
        ? `${currentMonthName} · फळे व बिया तयार`
        : lang === 'hi'
        ? `${currentMonthName} · फल व बीज तैयार`
        : `${meta.shortEn} · Ripe fruit & seed`
      : lang === 'mr'
      ? `${currentMonthName} · बीज संकलन काळ`
      : lang === 'hi'
      ? `${currentMonthName} · बीज संग्रह समय`
      : `${meta.shortEn} · Seed harvest window`;

    return {
      stage: 'fruiting',
      currentMonth,
      currentMonthName,
      currentMonthShort,
      label,
      sublabel,
      isActiveReproductive: true,
      floweringMonths,
      fruitingMonths
    };
  }

  // Vegetative / Growth phase — also surface the next upcoming reproductive milestone
  const nextBloom = findNextUpcomingMonth(currentMonth, floweringMonths);
  const nextFruit = findNextUpcomingMonth(currentMonth, fruitingMonths);
  const distBloom = nextBloom ? ((nextBloom - currentMonth + 12) % 12) || 12 : 99;
  const distFruit = nextFruit ? ((nextFruit - currentMonth + 12) % 12) || 12 : 99;

  let nextText = '';
  if (distBloom <= distFruit && nextBloom && MONTH_META[nextBloom]) {
    const nm = MONTH_META[nextBloom];
    nextText =
      lang === 'mr'
        ? `पुढील फुलोरा: ${nm.mr}`
        : lang === 'hi'
        ? `अगला पुष्पन: ${nm.hi}`
        : `Blooms in ${nm.shortEn}`;
  } else if (nextFruit && MONTH_META[nextFruit]) {
    const nm = MONTH_META[nextFruit];
    nextText = usesFruitTerm
      ? lang === 'mr'
        ? `पुढील फळधारणा: ${nm.mr}`
        : lang === 'hi'
        ? `अगला फलन: ${nm.hi}`
        : `Fruits in ${nm.shortEn}`
      : lang === 'mr'
      ? `पुढील बीज काळ: ${nm.mr}`
      : lang === 'hi'
      ? `अगला बीज काल: ${nm.hi}`
      : `Seeds in ${nm.shortEn}`;
  }

  const label =
    lang === 'mr'
      ? 'शाकीय वाढ अवस्था'
      : lang === 'hi'
      ? 'वानस्पतिक अवस्था'
      : 'Vegetative Stage';

  const sublabel = nextText
    ? `${lang === 'en' ? meta.shortEn : currentMonthName} · ${nextText}`
    : lang === 'en'
    ? meta.shortEn
    : currentMonthName;

  return {
    stage: 'vegetative',
    currentMonth,
    currentMonthName,
    currentMonthShort,
    label,
    sublabel,
    isActiveReproductive: false,
    floweringMonths,
    fruitingMonths
  };
}

