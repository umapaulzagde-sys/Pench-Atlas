/**
 * Full Multilingual Localization Engine for Grass Field Notebook
 * Provides pure translations for Marathi (मराठी), Hindi (हिंदी), and English (English)
 * without extraneous English parentheticals.
 */

import { Language, GrassSpecies, Palatability, LeafFeel, InflorescenceLook } from '../types';
import { toPlainBotanicalLanguage } from './plainLanguageSimplifier';

export const palatabilityTranslations: Record<Palatability, Record<Language, string>> = {
  High: {
    mr: 'उत्तम चारा (जनावरे आवडीने खातात)',
    hi: 'उत्तम चारा (पशु चाव से खाते हैं)',
    en: 'Excellent Grazing / High Palatability'
  },
  Medium: {
    mr: 'मध्यम चारा (कोवळे असताना खातात)',
    hi: 'मध्यम चारा (कोमल होने पर खाते हैं)',
    en: 'Moderate Grazing (Eaten when young)'
  },
  Low: {
    mr: 'कमी प्रतीचा चारा (जाड किंवा काटेरी)',
    hi: 'कम पसंद वाला चारा (कठोर या काँटेदार)',
    en: 'Low Grazing Value (Coarse / Spiny)'
  },
  'Non-palatable': {
    mr: 'जनावरे खात नाहीत (अखाद्य)',
    hi: 'पशु नहीं खाते (अखाद्य)',
    en: 'Not Eaten by Livestock'
  },
  Unpalatable: {
    mr: 'अखाद्य / चारा अयोग्य किंवा अप्रमाणित',
    hi: 'अखाद्य / चारे हेतु अनुपयुक्त',
    en: 'Unpalatable / Not Forage'
  },
  Toxic: {
    mr: 'विषारी / धोकादायक',
    hi: 'जहरीला / खतरनाक',
    en: 'Toxic / Hazardous'
  }
};

export const leafFeelTranslations: Record<LeafFeel, Record<Language, string>> = {
  smooth: {
    mr: 'गुळगुळीत पान (केस नाहीत)',
    hi: 'चिकनी पत्ती (बिना रोएँ)',
    en: 'Smooth & Hairless'
  },
  scabrid: {
    mr: 'खडबडीत पान (पॉलिश पेपरसारखे)',
    hi: 'खुरदरी पत्ती (रेगमाल जैसी)',
    en: 'Rough like Sandpaper'
  },
  hairy: {
    mr: 'मऊ केसाळ / लवदार पान',
    hi: 'मुलायम रोएँदार पत्ती',
    en: 'Softly Hairy'
  },
  rigid_prickly: {
    mr: 'कडक व काटेरी पान',
    hi: 'सख्त व काँटेदार पत्ती',
    en: 'Stiff & Prickly'
  }
};

export const inflorescenceTranslations: Record<InflorescenceLook, Record<Language, string>> = {
  digitate_spikes: {
    mr: 'हाताच्या बोटांसारख्या पसरलेल्या लोंब्या',
    hi: 'हाथ की उँगलियों जैसी फैली बालियाँ',
    en: 'Finger-like Clustered Spikes'
  },
  single_spike: {
    mr: 'टोकावर एकच सरळ कणीस',
    hi: 'सिरे पर एक ही सीधी बाली',
    en: 'Single Straight Top Spike'
  },
  panicle_open: {
    mr: 'फांद्यांचा पसरलेला मोकळा तुरा',
    hi: 'फैला हुआ फूलों का गुच्छा',
    en: 'Open Branched Flower Plume'
  },
  raceme: {
    mr: 'जोडीने किंवा पानात झाकलेल्या लोंब्या',
    hi: 'जोड़ीदार या पत्ती में लिपटी बालियाँ',
    en: 'Paired or Leaf-Cupped Spikes'
  },
  bristly_spike: {
    mr: 'काटेरी ब्रशसारखे गोल कणीस',
    hi: 'काँटेदार ब्रश जैसी गोल बाली',
    en: 'Bottlebrush / Bristly Spike'
  },
  fluffy_plume: {
    mr: 'रेशमी पांढरा कापसासारखा तुरा',
    hi: 'रेशमी सफेद रुई जैसी बाली',
    en: 'Silky Fluffy Feather Plume'
  }
};

// Simple everyday plant part headings
export const anatomyLabels = {
  ligule: {
    mr: 'पानाच्या बेचक्यातील छोटा पडदा किंवा लव',
    hi: 'पत्ती के जोड़ पर छोटी झिल्ली या रोएँ',
    en: 'Leaf-Joint Flap / Hair Line'
  },
  auricle: {
    mr: 'पानाच्या बुडाचे छोटे कान',
    hi: 'पत्ती के आधार के छोटे कान',
    en: 'Leaf-Base Ear Clasps'
  },
  collar: {
    mr: 'पान व खोड जोडणारा पट्टा',
    hi: 'पत्ती और तने का जोड़ पट्टा',
    en: 'Leaf–Stem Joint Band'
  }
};

// Simple, Village-Friendly Section Labels
export const uiSectionLabels = {
  diagnosticTitle: {
    mr: 'ओळखण्याच्या मुख्य खुणा',
    hi: 'पहचानने के मुख्य लक्षण',
    en: 'Key Features to Identify'
  },
  anatomyTitle: {
    mr: 'पान, खोड व सांध्याची सोपी ओळख',
    hi: 'पत्ती, तने व जोड़ की आसान पहचान',
    en: 'Leaf, Stem & Joint Details'
  },
  habitatTitle: {
    mr: 'कुठे वाढते (जमीन व जागा)',
    hi: 'कहाँ उगता है (मिट्टी व जगह)',
    en: 'Where It Grows (Habitat)'
  },
  distributionTitle: {
    mr: 'पेंच व महाराष्ट्रात कुठे दिसते',
    hi: 'पेंच और महाराष्ट्र में कहाँ मिलता है',
    en: 'Where Found in Pench & Maharashtra'
  },
  floweringTitle: {
    mr: 'फुले व फळे येण्याचा काळ',
    hi: 'फूल और फल आने का समय',
    en: 'Flowering & Fruiting Months'
  },
  nutritiveTitle: {
    mr: 'चारा गुणवत्ता व पौष्टिकता',
    hi: 'चारा गुणवत्ता और पोषण',
    en: 'Forage Quality & Nutrition'
  },
  ecologicalTitle: {
    mr: 'जंगलासाठी व वन्यजीवांसाठी उपयोग',
    hi: 'जंगल और वन्यजीवों के लिए उपयोग',
    en: 'Value for Forest & Wildlife'
  },
  habitTitle: {
    mr: 'वनस्पती कशी वाढते व उंची',
    hi: 'पौधा कैसे बढ़ता है व ऊँचाई',
    en: 'Growth Form & Height'
  },
  seedAppearanceTitle: {
    mr: 'बिया कशा दिसतात',
    hi: 'बीज कैसे दिखते हैं',
    en: 'How the Seeds Look'
  },
  seedCharacteristicsTitle: {
    mr: 'बिया कधी व कशा गोळा कराव्या',
    hi: 'बीज कब और कैसे इकट्ठा करें',
    en: 'Seed Harvest, Weight & Spread'
  },
  compareTitle: {
    mr: 'समोरासमोर तुलना',
    hi: 'तुलनात्मक परीक्षण',
    en: 'Side-by-Side Comparison'
  },
  recordTitle: {
    mr: 'क्षेत्रीय निरीक्षण नोंद',
    hi: 'क्षेत्रीय अवलोकन प्रविष्टि',
    en: 'Record Field Observation'
  },
  photoCreditsTitle: {
    mr: 'छायाचित्र स्रोत व परवाना तपशील',
    hi: 'छायाचित्र स्रोत एवं लाइसेंस विवरण',
    en: 'Image Attribution & Licensing'
  }
};

/**
 * Translates month names and ranges into Marathi/Hindi
 */
export function localizeSeason(text: string, lang: Language): string {
  if (lang === 'en') return text;

  const monthMapMr: Record<string, string> = {
    'January': 'जानेवारी',
    'February': 'फेब्रुवारी',
    'March': 'मार्च',
    'April': 'एप्रिल',
    'May': 'मे',
    'June': 'जून',
    'July': 'जुलै',
    'August': 'ऑगस्ट',
    'September': 'सप्टेंबर',
    'October': 'ऑक्टोबर',
    'November': 'नोव्हेंबर',
    'December': 'डिसेंबर',
    'to': 'ते',
    'Throughout the year': 'वर्षभर'
  };

  const monthMapHi: Record<string, string> = {
    'January': 'जनवरी',
    'February': 'फरवरी',
    'March': 'मार्च',
    'April': 'अप्रैल',
    'May': 'मई',
    'June': 'जून',
    'July': 'जुलाई',
    'August': 'अगस्त',
    'September': 'सितंबर',
    'October': 'अक्टूबर',
    'November': 'नवंबर',
    'December': 'दिसंबर',
    'to': 'से',
    'Throughout the year': 'वर्ष भर'
  };

  let res = text;
  const map = lang === 'mr' ? monthMapMr : monthMapHi;
  for (const [en, localized] of Object.entries(map)) {
    res = res.replace(new RegExp(`\\b${en}\\b`, 'gi'), localized);
  }
  return res;
}

/**
 * Localizes common botanical phrases in ligule, auricle, collar descriptions
 */
export function localizeBotanicalText(text: string, lang: Language): string {
  if (!text) return text;
  if (lang === 'en') return toPlainBotanicalLanguage(text, 'en');

  if (lang === 'mr') {
    const out = text
      .replace(/Absent or poorly developed/gi, 'नसते किंवा अतिशय बारीक')
      .replace(/Absent/gi, 'नसतो')
      .replace(/Glabrous, distinct pale band/gi, 'केस नसलेला गुळगुळीत फिकट पट्टा')
      .replace(/Glabrous/gi, 'केस नसलेले गुळगुळीत')
      .replace(/Membranous, ciliolate at apex/gi, 'पातळ पडद्यासारखा, टोकावर बारीक लव असलेला')
      .replace(/Membranous/gi, 'पातळ पडद्यासारखा')
      .replace(/Ciliate fringe of white hairs/gi, 'पांढऱ्या बारीक केसांची दाट लव')
      .replace(/Ciliate fringe/gi, 'बारीक केसांची लव')
      .replace(/Pubescent/gi, 'बारीक मऊ लवदार')
      .replace(/Pilose/gi, 'लांब मऊ केसाळ')
      .replace(/Villous/gi, 'दाट मऊ केसाळ')
      .replace(/Hispid/gi, 'कठोर केसाळ')
      .replace(/Minute/gi, 'अतिशय बारीक')
      .replace(/Truncate/gi, 'सपाट कापलेला')
      .replace(/Lacerate/gi, 'फाटल्यासारखा')
      .replace(/Obtuse/gi, 'बोथट टोकाचा')
      .replace(/Acute/gi, 'टोकदार')
      .replace(/Collar/gi, 'पान व खोडाचा सांधा')
      .replace(/Sheath/gi, 'खोडावरील पानाचे वेष्टन')
      .replace(/Rim of hairs/gi, 'केसांची किनार')
      .replace(/Hairy/gi, 'केसाळ')
      .replace(/Clasping/gi, 'खोडाला घट्ट पकडणारे');
    return toPlainBotanicalLanguage(out, 'mr');
  }

  if (lang === 'hi') {
    const out = text
      .replace(/Absent or poorly developed/gi, 'नहीं होता या बहुत बारीक होता है')
      .replace(/Absent/gi, 'नहीं होता')
      .replace(/Glabrous, distinct pale band/gi, 'बिना रोएँ का चिकना हल्का पट्टा')
      .replace(/Glabrous/gi, 'बिना रोएँ का चिकना')
      .replace(/Membranous, ciliolate at apex/gi, 'पतली झिल्ली जैसा, सिरे पर बारीक रोएँ')
      .replace(/Membranous/gi, 'पतली झिल्ली जैसा')
      .replace(/Ciliate fringe of white hairs/gi, 'सफेद बारीक बालों की घनी कतार')
      .replace(/Ciliate fringe/gi, 'बारीक बालों की कतार')
      .replace(/Pubescent/gi, 'हल्के मुलायम रोएँ वाला')
      .replace(/Pilose/gi, 'कोमल लंबे बालों वाला')
      .replace(/Minute/gi, 'बहुत बारीक')
      .replace(/Truncate/gi, 'सपाट कटा हुआ')
      .replace(/Lacerate/gi, 'कटा-फटा');
    return toPlainBotanicalLanguage(out, 'hi');
  }

  return text;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

/**
 * Lightweight phonetic Latin -> Devanagari fallback used ONLY when a user-added
 * species has no stored Marathi/Hindi name yet and the user switches the UI to mr/hi.
 */
function transliterateLatinToDevanagari(input: string): string {
  const clean = input.trim();
  if (!clean || DEVANAGARI_RE.test(clean)) return clean;

  // Common Indian botanical & common-name dictionary for instant accurate Marathi/Hindi rendering
  const exactDict: Record<string, string> = {
    'bael': 'बेल',
    'bengal quince': 'बेल',
    'wood apple': 'कवठ',
    'mango': 'आंबा',
    'neem': 'कडुलिंब',
    'teak': 'सागवान',
    'banyan': 'वड',
    'peepal': 'पिंपळ',
    'sacred fig': 'पिंपळ',
    'ashoka': 'अशोक',
    'ashoka tree': 'अशोक',
    'flame of the forest': 'पळस',
    'mahua': 'मोह',
    'tamarind': 'चिंच',
    'amla': 'आवळा',
    'indian gooseberry': 'आवळा',
    'tulsi': 'तुळस',
    'holy basil': 'तुळस',
    'turmeric': 'हळद',
    'ginger': 'आले',
    'aloe vera': 'कोरफड',
    'guava': 'पेरू',
    'jamun': 'जांभूळ',
    'pomegranate': 'डाळिंब',
    'bamboo': 'बांबू',
    'bermuda grass': 'दूर्वा',
    'lemon grass': 'गवती चहा',
    'lemongrass': 'गवती चहा',
    'vetiver': 'वाळा',
    'khus': 'वाळा',
    'night-flowering jasmine': 'पारिजातक',
    'coral jasmine': 'पारिजातक',
    'kangaroo grass': 'बोंगडा गवत',
    'red oat grass': 'बोंगडा गवत',
    'spear grass': 'कुसळी गवत',
    'black speargrass': 'कुसळी गवत',
    'marvel grass': 'मारवेल गवत',
    'buffel grass': 'अंजन गवत',
    'johnson grass': 'बोरू गवत',
    'reishi': 'गॅनोडर्मा अळंबी',
    'lingzhi': 'गॅनोडर्मा अळंबी'
  };

  const lower = clean.toLowerCase();
  if (exactDict[lower]) return exactDict[lower];

  const consonantMap: Record<string, string> = {
    ksh: 'क्ष', gya: 'ज्ञ', kh: 'ख', gh: 'घ', chh: 'छ', ch: 'च', jh: 'झ',
    th: 'थ', dh: 'ध', ph: 'फ', bh: 'भ', sh: 'श',
    k: 'क', g: 'ग', c: 'क', j: 'ज', t: 'त', d: 'द', n: 'न',
    p: 'प', f: 'फ', b: 'ब', m: 'म', y: 'य', r: 'र', l: 'ल',
    v: 'व', w: 'व', s: 'स', h: 'ह', z: 'झ', q: 'क', x: 'क्स'
  };
  const vowelIndep: Record<string, string> = {
    aa: 'आ', ee: 'ई', ii: 'ई', oo: 'ऊ', uu: 'ऊ', ai: 'ऐ', au: 'औ', ou: 'औ',
    a: 'अ', e: 'ए', i: 'इ', o: 'ओ', u: 'उ'
  };
  const vowelMatra: Record<string, string> = {
    aa: 'ा', ee: 'ी', ii: 'ी', oo: 'ू', uu: 'ू', ai: 'ै', au: 'ौ', ou: 'ौ',
    a: '', e: 'े', i: 'ि', o: 'ो', u: 'ु'
  };

  const transliterateWord = (word: string): string => {
    if (!/^[a-zA-Z]+$/.test(word)) return word;
    const w = word.toLowerCase();
    if (exactDict[w]) return exactDict[w];
    let out = '';
    let i = 0;
    while (i < w.length) {
      // Check vowel at current position
      const v2 = w.slice(i, i + 2);
      const v1 = w[i];
      if (vowelIndep[v2]) {
        out += vowelIndep[v2];
        i += 2;
        continue;
      }
      if (vowelIndep[v1]) {
        out += vowelIndep[v1];
        i += 1;
        continue;
      }
      // Check consonant
      const c3 = w.slice(i, i + 3);
      const c2 = w.slice(i, i + 2);
      let cons = '';
      let step = 1;
      if (consonantMap[c3]) {
        cons = consonantMap[c3];
        step = 3;
      } else if (consonantMap[c2]) {
        cons = consonantMap[c2];
        step = 2;
      } else if (consonantMap[v1]) {
        cons = consonantMap[v1];
        step = 1;
      } else {
        out += v1;
        i += 1;
        continue;
      }
      i += step;
      // Look ahead for following vowel matra
      const nv2 = w.slice(i, i + 2);
      const nv1 = w[i] || '';
      if (vowelMatra[nv2] !== undefined) {
        out += cons + vowelMatra[nv2];
        i += 2;
      } else if (nv1 && vowelMatra[nv1] !== undefined) {
        out += cons + vowelMatra[nv1];
        i += 1;
      } else if (i < w.length) {
        out += cons + '्';
      } else {
        out += cons;
      }
    }
    return out;
  };

  return clean
    .split(/(\s+|-)/)
    .map((part) => (/^[a-zA-Z]+$/.test(part) ? transliterateWord(part) : part))
    .join('');
}

/**
 * Extracts a clean Hindi or Marathi vernacular label tagged inside `localNames`
 * (e.g. "हिंदी: बेल", "हिन्दी: बेल", "मराठी: बेल").
 */
export function extractTaggedLocalName(localNames: string[] | undefined, lang: 'mr' | 'hi'): string {
  if (!Array.isArray(localNames) || localNames.length === 0) return '';
  const prefixes =
    lang === 'hi'
      ? ['हिंदी:', 'हिन्दी:', 'hi:', 'hindi:']
      : ['मराठी:', 'mr:', 'marathi:'];
  for (const raw of localNames) {
    const trimmed = String(raw || '').trim();
    const lower = trimmed.toLowerCase();
    for (const p of prefixes) {
      if (lower.startsWith(p)) {
        const val = trimmed.slice(p.length).trim();
        if (val) return val;
      }
    }
  }
  return '';
}

/**
 * Returns the properly localized display name of any curated OR user-added species
 * for Marathi ('mr'), Hindi ('hi'), or English ('en').
 * Guarantees newly added species NEVER stay stuck in English when switching to Marathi or Hindi.
 */
export function getLocalizedSpeciesName(species: GrassSpecies, lang: Language): string {
  if (!species) return '';

  if (lang === 'en') {
    const en = (species.englishName || '').trim();
    if (en && !DEVANAGARI_RE.test(en)) return en;
    const latinLocal = (species.localNames || []).find(
      (n) => n && !DEVANAGARI_RE.test(n) && !/^(hi|mr|हिंदी|हिन्दी|मराठी):/i.test(n)
    );
    return en || latinLocal || species.scientificName || species.marathiName || '';
  }

  if (lang === 'hi') {
    const taggedHi = extractTaggedLocalName(species.localNames, 'hi');
    if (taggedHi) return taggedHi;

    const mr = (species.marathiName || '').trim();
    if (mr && DEVANAGARI_RE.test(mr)) {
      return mr;
    }

    const anyDevanagari = (species.localNames || []).find(
      (n) => DEVANAGARI_RE.test(n) && !/^(मराठी|mr):/i.test(n.trim())
    );
    if (anyDevanagari) {
      return anyDevanagari.replace(/^(हिंदी|हिन्दी|hi):\s*/i, '').trim();
    }

    const fallbackSource = (species.marathiName || species.englishName || species.scientificName || '').trim();
    return transliterateLatinToDevanagari(fallbackSource);
  }

  // Marathi ('mr')
  const mr = (species.marathiName || '').trim();
  if (mr && DEVANAGARI_RE.test(mr)) {
    return mr;
  }

  const taggedMr = extractTaggedLocalName(species.localNames, 'mr');
  if (taggedMr) return taggedMr;

  const anyDevanagari = (species.localNames || []).find(
    (n) => DEVANAGARI_RE.test(n) && !/^(हिंदी|हिन्दी|hi):/i.test(n.trim())
  );
  if (anyDevanagari) {
    return anyDevanagari.replace(/^(मराठी|mr):\s*/i, '').trim();
  }

  const taggedHi = extractTaggedLocalName(species.localNames, 'hi');
  if (taggedHi) return taggedHi;

  const fallbackSource = (species.marathiName || species.englishName || species.scientificName || '').trim();
  return transliterateLatinToDevanagari(fallbackSource);
}

