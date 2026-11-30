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
