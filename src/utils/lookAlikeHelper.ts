import { GrassSpecies, InflorescenceLook } from '../types';

type NormalizedPlantType = NonNullable<GrassSpecies['plantType']>;

export interface LookAlikeMatch {
  species: GrassSpecies;
  reasonEn: string;
  reasonMr: string;
  reasonHi: string;
  badgeType: 'explicit' | 'weed_vs_native' | 'same_genus' | 'field_twin';
}

interface CuratedPair {
  a: string;
  b: string;
  reasonEn: string;
  reasonMr: string;
  reasonHi: string;
  badgeType: LookAlikeMatch['badgeType'];
}

/**
 * Curated high-value Maharashtra & Central India field confusion pairs
 * (e.g. Marvel vs Dongari, invasive weeds vs native flora, similar forest trees).
 */
const CURATED_LOOK_ALIKE_PAIRS: CuratedPair[] = [
  {
    a: 'dichanthium_annulatum',
    b: 'chrysopogon_fulvus',
    reasonEn: 'Both are prime Maharashtra meadow grasses (Marvel vs Dongari)',
    reasonMr: 'दोन्ही प्रमुख कुरण गवते (मारवेल विरुद्ध डोंगरी)',
    reasonHi: 'दोनों प्रमुख चरागाह घासें (मारवेल बनाम डोंगरी)',
    badgeType: 'field_twin'
  },
  {
    a: 'dichanthium_annulatum',
    b: 'bothriochloa_pertusa',
    reasonEn: 'Very similar finger-like spikes; check pit on glume',
    reasonMr: 'सारखे बोटासारखे तुरे; खळग्यावरून फरक ओळखा',
    reasonHi: 'एक जैसे उंगलीनुमा पुष्पगुच्छ; गड्ढे से पहचानें',
    badgeType: 'field_twin'
  },
  {
    a: 'dichanthium_annulatum',
    b: 'sehima_nervosum',
    reasonEn: 'Often grow together in climax meadows (Marvel vs Sheda)',
    reasonMr: 'कुरणात एकत्र वाढतात (मारवेल विरुद्ध शेडा)',
    reasonHi: 'चरागाह में साथ उगती हैं (मारवेल बनाम शेडा)',
    badgeType: 'field_twin'
  },
  {
    a: 'chrysopogon_fulvus',
    b: 'heteropogon_contortus',
    reasonEn: 'Golden-brown panicles on rocky slopes (Dongari vs Kusal)',
    reasonMr: 'डोंगर उतारावर सोनेरी तुरे (डोंगरी विरुद्ध कुसळ)',
    reasonHi: 'पहाड़ी ढलानों पर सुनहरे गुच्छे (डोंगरी बनाम कुसल)',
    badgeType: 'field_twin'
  },
  {
    a: 'heteropogon_contortus',
    b: 'themeda_triandra',
    reasonEn: 'Twisted dark awns & reddish clumps in post-monsoon grass',
    reasonMr: 'काळे वाकडे काटे व लालसर गवत (कुसळ विरुद्ध भोंगळी)',
    reasonHi: 'मुड़े हुए काले कांटे व लालिमा (कुसल बनाम थीमेडा)',
    badgeType: 'field_twin'
  },
  {
    a: 'themeda_triandra',
    b: 'themeda_quadrivalvis',
    reasonEn: 'Closely related Kangaroo grasses; check annual vs perennial clump',
    reasonMr: 'एकाच वंशातील गवते; हंगामी व बहुवार्षिक फरक पहा',
    reasonHi: 'एक ही वंश की घासें; वार्षिक व बहुवर्षीय अंतर देखें',
    badgeType: 'same_genus'
  },
  {
    a: 'cynodon_dactylon',
    b: 'dactyloctenium_aegyptium',
    reasonEn: 'Creeping mats with digitate finger spikes (Doob vs Crowfoot)',
    reasonMr: 'पसरणारे गवत व बोटांसारखे तुरे (हरळी विरुद्ध मकरा)',
    reasonHi: 'फैलने वाली घास व उंगली जैसे सिरे (दूब बनाम मकरा)',
    badgeType: 'field_twin'
  },
  {
    a: 'cynodon_dactylon',
    b: 'eleusine_indica',
    reasonEn: 'Similar flat-stemmed tufts with radiating spikes',
    reasonMr: 'चपटे खोड व पसरलेले तुरे (हरळी विरुद्ध नाचणी गवत)',
    reasonHi: 'चपटे तने व फैले हुए पुष्पगुच्छ',
    badgeType: 'field_twin'
  },
  {
    a: 'chrysopogon_zizanioides',
    b: 'cymbopogon_martinii',
    reasonEn: 'Tall aromatic grasses; check root scent vs leaf oil aroma',
    reasonMr: 'उंच सुगंधी गवते (वाळा मुळे विरुद्ध रोषा पाने)',
    reasonHi: 'ऊँची सुगंधित घासें (खस जड़ बनाम रोषा पत्ती)',
    badgeType: 'field_twin'
  },
  {
    a: 'cenchrus_ciliaris',
    b: 'cenchrus_setigerus',
    reasonEn: 'Foxtail-like bristled spikes (Dhaman / Anjan look-alikes)',
    reasonMr: 'कोल्ह्यांच्या शेपटीसारखे तुरे (धामण / अंजन)',
    reasonHi: 'लोमड़ी की पूँछ जैसे ब्रिसल वाले गुच्छे (अंजन)',
    badgeType: 'same_genus'
  },
  {
    a: 'prosopis_juliflora',
    b: 'vachellia_nilotica',
    reasonEn: 'Invasive Vedi Babhul vs Native Desi Babhul — check thorns & pods',
    reasonMr: 'आक्रमक वेडी बाभूळ विरुद्ध देशी बाभूळ — काटे व शेंगा पहा',
    reasonHi: 'आक्रामक विलायती बबूल बनाम देसी बबूल — काँटे व फली देखें',
    badgeType: 'weed_vs_native'
  },
  {
    a: 'cassia_tora',
    b: 'stylosanthes_hamata',
    reasonEn: 'Invasive Tarota weed vs Nutritious introduced pasture legume (Caribbean Stylo)',
    reasonMr: 'तण तरोटा विरुद्ध पौष्टिक विदेशी द्विदल चारा (स्टायलो)',
    reasonHi: 'खरपतवार तरोटा बनाम पौष्टिक दलहनी चारा (स्टाइलो)',
    badgeType: 'weed_vs_native'
  },
  {
    a: 'parthenium_hysterophorus',
    b: 'tridax_procumbens',
    reasonEn: 'Invasive Congress grass vs common wild Daisy-like herb',
    reasonMr: 'हानिकारक गाजरगवत विरुद्ध कंबरमोडी (दगडी पाला)',
    reasonHi: 'हानिकारक गाजरघास बनाम सामान्य जंगली बूटी',
    badgeType: 'weed_vs_native'
  },
  {
    a: 'echinochloa_colona',
    b: 'dichanthium_annulatum',
    reasonEn: 'Moist-soil Jungle Rice (Sawa) vs upland Marvel fodder grass',
    reasonMr: 'पाणथळ सावा चारा गवत विरुद्ध माळरानावरील मारवेल गवत',
    reasonHi: 'नम भूमि की सावा चारा घास बनाम ऊँची भूमि की मारवेल घास',
    badgeType: 'field_twin'
  },
  {
    a: 'imperata_cylindrica',
    b: 'saccharum_spontaneum',
    reasonEn: 'Silky white plume grasses (Dabh / Cogon vs Kans)',
    reasonMr: 'पांढरे रेशमी तुरे (दर्भ गवत विरुद्ध कास गवत)',
    reasonHi: 'सफेद रेशमी गुच्छे (डाभ बनाम कांस घास)',
    badgeType: 'field_twin'
  },
  {
    a: 'terminalia_elliptica',
    b: 'terminalia_arjuna',
    reasonEn: 'Often confused Terminalia trees (Ain dark cracked bark vs Arjun smooth pale bark)',
    reasonMr: 'ऐन (काळी खडबडीत साल) विरुद्ध अर्जुन (पांढरट गुळगुळीत साल)',
    reasonHi: 'साजा/ऐन (काली खुरदुरी छाल) बनाम अर्जुन (चिकनी हल्की छाल)',
    badgeType: 'same_genus'
  },
  {
    a: 'terminalia_bellirica',
    b: 'terminalia_chebula',
    reasonEn: 'Triphala forest trees (Behada vs Hirda) — compare leaves & fruits',
    reasonMr: 'त्रिफळा वृक्ष (बेहडा विरुद्ध हिरडा) — पाने व फळे पहा',
    reasonHi: 'त्रिफला वृक्ष (बहेड़ा बनाम हरड़) — पत्ते व फल देखें',
    badgeType: 'same_genus'
  },
  {
    a: 'butea_monosperma',
    b: 'erythrina_suberosa',
    reasonEn: 'Bright orange-red summer forest blooms (Palash vs Pangara)',
    reasonMr: 'उन्हाळ्यातील लाल-केशरी फुले (पळस विरुद्ध पांगारा)',
    reasonHi: 'गर्मियों के लाल-नारंगी फूल (पलाश बनाम पांगारा)',
    badgeType: 'field_twin'
  }
];

function getNormalizedPlantType(sp: GrassSpecies): NormalizedPlantType {
  if (sp.plantType) return sp.plantType;
  const fam = (sp.family || '').toLowerCase();
  if (fam.includes('fab') || fam.includes('legum')) return 'legume';
  return 'grass';
}

function getGenus(scientificName: string): string {
  return (scientificName || '').trim().split(/\s+/)[0]?.toLowerCase() || '';
}

function getInflorescenceReason(look: InflorescenceLook): { en: string; mr: string; hi: string } {
  switch (look) {
    case 'digitate_spikes':
      return {
        en: 'Similar finger-like radiating flower spikes',
        mr: 'दोन्हींचे बोटांसारखे पसरलेले तुरे',
        hi: 'दोनों के उंगलीनुमा फैले हुए पुष्पगुच्छ'
      };
    case 'fluffy_plume':
      return {
        en: 'Similar feathery / silky plume seed heads',
        mr: 'दोन्हींचे मऊ रेशमी पिसांसारखे तुरे',
        hi: 'दोनों के रेशमी पंखनुमा पुष्पगुच्छ'
      };
    case 'bristly_spike':
      return {
        en: 'Similar dense bristled / foxtail spikes',
        mr: 'दोन्हींचे दाट काटेरी / शेपटीसारखे तुरे',
        hi: 'दोनों के घने ब्रिसल वाले पुष्पगुच्छ'
      };
    case 'single_spike':
      return {
        en: 'Similar single terminal spike / spear-like seed head',
        mr: 'दोन्हींचे एकच सरळ / भाल्यासारखे तुरे',
        hi: 'दोनों में एकल सीधा पुष्पगुच्छ'
      };
    case 'raceme':
      return {
        en: 'Similar raceme flower clusters along the stem',
        mr: 'दोन्हींचे सारख्या मांडणीचे फुलोरे',
        hi: 'दोनों में समान रेसीम पुष्पगुच्छ'
      };
    case 'panicle_open':
      return {
        en: 'Similar open airy branched flower panicles',
        mr: 'दोन्हींचे मोकळे फांद्यांचे पसरलेले तुरे',
        hi: 'दोनों के फैले हुए खुले पुष्पगुच्छ'
      };
  }
}

/**
 * Automatically finds the closest look-alike species for a given plant
 * using curated Maharashtra field pairs, explicit look-alike text mentions,
 * invasive-vs-native contrasts, same genus/tribe, and morphological similarity.
 */
export function findClosestLookAlikes(
  target: GrassSpecies,
  allSpecies: GrassSpecies[],
  limit = 3
): LookAlikeMatch[] {
  const candidates = allSpecies.filter((sp) => sp.id !== target.id);
  if (candidates.length === 0) return [];

  const targetType = getNormalizedPlantType(target);
  const targetGenus = getGenus(target.scientificName);
  const targetFamily = (target.family || '').toLowerCase();
  const targetTribe = (target.tribe || '').toLowerCase();

  const targetDiffText = [
    target.treeIdentification?.similarSpeciesDiffEn || '',
    target.treeIdentification?.similarSpeciesDiffMr || '',
    target.keyDiagnosticFeatures || ''
  ]
    .join(' ')
    .toLowerCase();

  const scored: Array<{ match: LookAlikeMatch; score: number }> = [];

  for (const sp of candidates) {
    let score = 0;
    let reasonEn = '';
    let reasonMr = '';
    let reasonHi = '';
    let badgeType: LookAlikeMatch['badgeType'] = 'field_twin';

    // 1. Curated iconic field confusion pair
    const curated = CURATED_LOOK_ALIKE_PAIRS.find(
      (p) => (p.a === target.id && p.b === sp.id) || (p.b === target.id && p.a === sp.id)
    );
    if (curated) {
      score += 140;
      reasonEn = curated.reasonEn;
      reasonMr = curated.reasonMr;
      reasonHi = curated.reasonHi;
      badgeType = curated.badgeType;
    }

    // 2. Explicit mention in target's similarSpeciesDiff / diagnostic text
    const spSciLower = (sp.scientificName || '').toLowerCase();
    const spMarathiFirst = (sp.marathiName || '').split(/[(/,]/)[0]?.trim().toLowerCase() || '';
    const spEnglishFirst = (sp.englishName || '').split(/[(/,]/)[0]?.trim().toLowerCase() || '';
    if (
      targetDiffText &&
      ((spSciLower.length > 5 && targetDiffText.includes(spSciLower)) ||
        (spMarathiFirst.length > 2 && targetDiffText.includes(spMarathiFirst)) ||
        (spEnglishFirst.length > 4 && targetDiffText.includes(spEnglishFirst)))
    ) {
      score += 120;
      if (!reasonEn) {
        reasonEn = 'Directly noted as a field look-alike';
        reasonMr = 'ओळख मार्गदर्शकात नमूद सारखी प्रजाती';
        reasonHi = 'पहचान गाइड में उल्लिखित मिलती-जुलती प्रजाति';
        badgeType = 'explicit';
      }
    }

    const spType = getNormalizedPlantType(sp);
    const spGenus = getGenus(sp.scientificName);
    const spFamily = (sp.family || '').toLowerCase();
    const spTribe = (sp.tribe || '').toLowerCase();

    // 3. Same genus (strong botanical look-alike)
    if (targetGenus && spGenus && targetGenus === spGenus) {
      score += 62;
      if (!reasonEn) {
        reasonEn = `Same genus (${sp.scientificName.split(' ')[0]}) — verify fine leaf & seed cues`;
        reasonMr = `एकाच वंशातील (${sp.scientificName.split(' ')[0]}) — पाने व बियांची खूण तपासा`;
        reasonHi = `एक ही वंश (${sp.scientificName.split(' ')[0]}) — पत्ती व बीज लक्षण जाँचें`;
        badgeType = 'same_genus';
      }
    }

    // 4. Invasive Weed vs Native Grass/Legume/Tree contrast
    const isWeedVsNative =
      (targetType === 'weed' && (spType === 'grass' || spType === 'legume' || spType === 'tree')) ||
      (spType === 'weed' && (targetType === 'grass' || targetType === 'legume' || targetType === 'tree'));

    if (isWeedVsNative && targetFamily && spFamily && targetFamily === spFamily) {
      score += 52;
      if (!reasonEn) {
        reasonEn = 'Invasive weed vs native species in the same plant family';
        reasonMr = 'तण विरुद्ध देशी वनस्पती (एकाच कुळातील)';
        reasonHi = 'खरपतवार बनाम देसी प्रजाति (एक ही कुल)';
        badgeType = 'weed_vs_native';
      }
    } else if (targetType === 'weed' && spType === 'grass' && target.inflorescenceLook === sp.inflorescenceLook) {
      score += 42;
      if (!reasonEn) {
        reasonEn = 'Invasive weed vs native grass with similar seed head';
        reasonMr = 'आक्रमक तण विरुद्ध सारखे दिसणारे देशी गवत';
        reasonHi = 'आक्रामक खरपतवार बनाम मिलती-जुलती देसी घास';
        badgeType = 'weed_vs_native';
      }
    }

    // 5. Same category / family / tribe
    if (targetType === spType) score += 24;
    if (targetFamily && spFamily && targetFamily === spFamily) score += 14;
    if (targetTribe && spTribe && targetTribe === spTribe && targetTribe !== 'unknown') {
      score += 22;
    }

    // 6. Morphological cues (inflorescence look + leaf feel + tree/weed category)
    if (
      target.inflorescenceLook &&
      sp.inflorescenceLook &&
      target.inflorescenceLook === sp.inflorescenceLook
    ) {
      score += 22;
      if (!reasonEn) {
        const infReason = getInflorescenceReason(target.inflorescenceLook);
        reasonEn = infReason.en;
        reasonMr = infReason.mr;
        reasonHi = infReason.hi;
      }
    }

    if (target.leafBladeFeel && sp.leafBladeFeel && target.leafBladeFeel === sp.leafBladeFeel) {
      score += 10;
    }

    if (targetType === 'tree' && spType === 'tree' && target.treeCategory && sp.treeCategory === target.treeCategory) {
      score += 18;
      if (!reasonEn) {
        reasonEn = 'Same forest tree group — compare bark, leaf & canopy';
        reasonMr = 'सारख्या वनवृक्ष गटातील — साल, पाने व पर्णछत्र तपासा';
        reasonHi = 'समान वनवृक्ष वर्ग — छाल, पत्ते व छत्र की तुलना करें';
      }
    }

    if (targetType === 'weed' && spType === 'weed' && target.weedCategory && sp.weedCategory === target.weedCategory) {
      score += 16;
      if (!reasonEn) {
        reasonEn = 'Similar invasive weed habit in the same habitat';
        reasonMr = 'एकाच परिसरात वाढणारे सारखे तण';
        reasonHi = 'एक ही क्षेत्र में उगने वाला समान खरपतवार';
      }
    }

    // Fallback clean reason
    if (!reasonEn) {
      if (targetType === 'medicinal' && spType === 'medicinal') {
        reasonEn = 'Related medicinal herb — verify leaf & flower structure';
        reasonMr = 'सारखी वनौषधी — पाने व फुलांची रचना तपासा';
        reasonHi = 'मिलती-जुलती वनौषधि — पत्ती व फूल जाँचें';
      } else if (targetType === 'legume' && spType === 'legume') {
        reasonEn = 'Similar wild legume — compare leaflets & seed pods';
        reasonMr = 'सारखी द्विदल प्रजाती — पाने व शेंगा तपासा';
        reasonHi = 'समान दलहनी प्रजाति — पत्ते व फलियाँ जाँचें';
      } else {
        reasonEn = 'Closely matching field traits & habitat';
        reasonMr = 'जंगलात सारखी लक्षणे व आढळ';
        reasonHi = 'मिलते-जुलते क्षेत्रीय लक्षण व आवास';
      }
    }

    scored.push({
      score,
      match: {
        species: sp,
        reasonEn,
        reasonMr,
        reasonHi,
        badgeType
      }
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.match);
}
