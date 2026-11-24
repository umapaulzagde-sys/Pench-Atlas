/**
 * Full Multilingual Localization Engine for Grass Field Notebook
 * Provides pure translations for Marathi (मराठी), Hindi (हिंदी), and English (English)
 * without extraneous English parentheticals.
 */

import { Language, GrassSpecies, Palatability, LeafFeel, InflorescenceLook } from '../types';

export const palatabilityTranslations: Record<Palatability, Record<Language, string>> = {
  High: {
    mr: 'उच्च चारा गुणवत्ता',
    hi: 'उच्च चारा गुणवत्ता',
    en: 'High Palatability'
  },
  Medium: {
    mr: 'मध्यम चारा (कोवळ्या अवस्थेत ग्राह्य)',
    hi: 'मध्यम चारा (कोमल अवस्था में ग्राह्य)',
    en: 'Moderate Palatability (Young stage)'
  },
  Low: {
    mr: 'कमी प्रतीचा चारा (राठ / शूकयुक्त)',
    hi: 'निम्न चारा गुणवत्ता (कठोर / शूकयुक्त)',
    en: 'Low Palatability (Coarse / Awned)'
  },
  'Non-palatable': {
    mr: 'अखाद्य',
    hi: 'अखाद्य',
    en: 'Non-palatable'
  },
  Toxic: {
    mr: 'विषारी / घातक',
    hi: 'विषाक्त / हानिकारक',
    en: 'Toxic'
  }
};

export const leafFeelTranslations: Record<LeafFeel, Record<Language, string>> = {
  smooth: {
    mr: 'गुळगुळीत पर्णपृष्ठ (रोमरहित)',
    hi: 'चिकनी पत्ती (रोमरहित)',
    en: 'Glabrous / Smooth'
  },
  scabrid: {
    mr: 'खरखरीत पर्णपृष्ठ',
    hi: 'खुरदरी पत्ती',
    en: 'Scabrid / Rough'
  },
  hairy: {
    mr: 'लवदार / रोमयुक्त पर्णपृष्ठ',
    hi: 'रोमिल पत्ती',
    en: 'Pubescent / Villous'
  },
  rigid_prickly: {
    mr: 'ताठ व कण्टकयुक्त पर्णपृष्ठ',
    hi: 'कठोर एवं कंटीली पत्ती',
    en: 'Rigid & Spinose'
  }
};

export const inflorescenceTranslations: Record<InflorescenceLook, Record<Language, string>> = {
  digitate_spikes: {
    mr: 'पंजाकार / हस्ताकृती कणसे',
    hi: 'अंगुलि सदृश मंजरी',
    en: 'Digitate Racemes / Spikes'
  },
  single_spike: {
    mr: 'एकल अग्रस्थ कणीस',
    hi: 'एकल अग्रस्थ मंजरी',
    en: 'Solitary Terminal Spike'
  },
  panicle_open: {
    mr: 'विस्तृत शाखित पुष्पगुच्छ',
    hi: 'विस्तृत शाखित पुष्पगुच्छ',
    en: 'Open Effuse Panicle'
  },
  raceme: {
    mr: 'युग्मित किंवा पर्णवेष्टित कणसे',
    hi: 'युग्मित अथवा पर्णवेष्टित मंजरी',
    en: 'Paired / Spatheate Racemes'
  },
  bristly_spike: {
    mr: 'शूकयुक्त दंडगोलाकार कणीस',
    hi: 'शूकयुक्त बेलनाकार मंजरी',
    en: 'Bristly / Involucrate Spike'
  },
  fluffy_plume: {
    mr: 'रेशमी श्वेत पुष्पतुरा',
    hi: 'रेशमी श्वेत पुष्पगुच्छ',
    en: 'Silky Plumose Panicle'
  }
};

// Standardized botanical anatomy headings
export const anatomyLabels = {
  ligule: {
    mr: 'लॅग्युल (पर्णकंठ पडदा / रोमरेषा)',
    hi: 'लिग्यूल (पर्णकंठ झिल्ली / रोमपंक्ति)',
    en: 'Ligule (Blade–Sheath Membrane)'
  },
  auricle: {
    mr: 'ऑरिकल (पर्णतळ कर्णभाग)',
    hi: 'ऑरिकल (पर्णमूल कर्णभाग)',
    en: 'Auricle (Basal Ear-like Projections)'
  },
  collar: {
    mr: 'कॉलर (पर्णकंठ संधिपट्टा)',
    hi: 'कॉलर (पर्णसंधि पट्टा)',
    en: 'Collar (Blade–Sheath Junction)'
  }
};

// Formal Botanical Monograph Section Labels
export const uiSectionLabels = {
  diagnosticTitle: {
    mr: 'प्रमुख निदान लक्षणे',
    hi: 'प्रमुख निदान लक्षण',
    en: 'Key Diagnostic Characters'
  },
  anatomyTitle: {
    mr: 'सूक्ष्म आकारशास्त्र व अवयव रचना',
    hi: 'सूक्ष्म आकारिकी एवं अंग संरचना',
    en: 'Diagnostic Morphology & Anatomy'
  },
  habitatTitle: {
    mr: 'नैसर्गिक अधिवास',
    hi: 'प्राकृतिक आवास',
    en: 'Habitat & Ecological Niche'
  },
  distributionTitle: {
    mr: 'पेंच व महाराष्ट्रातील वितरण',
    hi: 'पेंच एवं महाराष्ट्र में वितरण',
    en: 'Pench & Maharashtra Distribution'
  },
  floweringTitle: {
    mr: 'फुलोरा व फलधारणा काळ',
    hi: 'पुष्पन एवं फलन काल',
    en: 'Flowering & Fruiting Phenology'
  },
  nutritiveTitle: {
    mr: 'पोषणमूल्य व चारा गुणवत्ता',
    hi: 'पोषण मान एवं चारा गुणवत्ता',
    en: 'Nutritive Profile & Forage Value'
  },
  ecologicalTitle: {
    mr: 'परिसंस्था व संवर्धन भूमिका',
    hi: 'पारिस्थितिक एवं संरक्षण भूमिका',
    en: 'Ecological & Conservation Role'
  },
  habitTitle: {
    mr: 'वृद्धी स्वरूप व उंची',
    hi: 'वृद्धि स्वरूप एवं ऊँचाई',
    en: 'Growth Habit & Stature'
  },
  seedAppearanceTitle: {
    mr: 'बीज आकारशास्त्र व रचना',
    hi: 'बीज आकारिकी एवं संरचना',
    en: 'Seed Morphology & Appearance'
  },
  seedCharacteristicsTitle: {
    mr: 'बीज संकलन, वजन व प्रसार',
    hi: 'बीज संकलन, भार एवं प्रकीर्णन',
    en: 'Harvest Window, Seed Weight & Dispersal'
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
  if (lang === 'en' || !text) return text;

  if (lang === 'mr') {
    return text
      .replace(/Absent or poorly developed/gi, 'नसते किंवा अतिशय बारीक')
      .replace(/Absent/gi, 'नसतो')
      .replace(/Glabrous, distinct pale band/gi, 'केसरहित गुळगुळीत, फिकट पट्टा')
      .replace(/Glabrous/gi, 'केसरहित गुळगुळीत')
      .replace(/Membranous, ciliolate at apex/gi, 'पातळ पडद्यासारखा, टोकावर बारीक लव असलेला')
      .replace(/Membranous/gi, 'पातळ पडद्यासारखा')
      .replace(/Ciliate fringe of white hairs/gi, 'पांढऱ्या बारीक केसांची दाट लव')
      .replace(/Ciliate fringe/gi, 'बारीक केसांची लव')
      .replace(/Pubescent/gi, 'बारीक लवदार')
      .replace(/Pilose/gi, 'लांब मऊ केसाळ')
      .replace(/Villous/gi, 'दाट मऊ केसाळ')
      .replace(/Hispid/gi, 'कठोर केसाळ')
      .replace(/Minute/gi, 'अतिसूक्ष्म')
      .replace(/Truncate/gi, 'सपाट कापलेला')
      .replace(/Lacerate/gi, 'फाटल्यासारखा')
      .replace(/Obtuse/gi, 'बोथट टोकाचा')
      .replace(/Acute/gi, 'तीक्ष्ण टोकाचा')
      .replace(/Collar/gi, 'पर्णकंठ')
      .replace(/Sheath/gi, 'वेष्टन')
      .replace(/Rim of hairs/gi, 'केसांची किनार')
      .replace(/Hairy/gi, 'केसाळ')
      .replace(/Clasping/gi, 'खोडाला वेढणारे');
  }

  if (lang === 'hi') {
    return text
      .replace(/Absent or poorly developed/gi, 'अनुपस्थित अथवा अल्पविकसित')
      .replace(/Absent/gi, 'अनुपस्थित')
      .replace(/Glabrous, distinct pale band/gi, 'रोमरहित चिकना, हल्का रंगीन पट्टा')
      .replace(/Glabrous/gi, 'रोमरहित चिकना')
      .replace(/Membranous, ciliolate at apex/gi, 'झिल्लीदार, शीर्ष पर सूक्ष्म रोमिल')
      .replace(/Membranous/gi, 'झिल्लीदार')
      .replace(/Ciliate fringe of white hairs/gi, 'सफेद सूक्ष्म बालों की सघन पंक्ति')
      .replace(/Ciliate fringe/gi, 'बारीक बालों की कतार')
      .replace(/Pubescent/gi, 'सूक्ष्म रोमिल')
      .replace(/Pilose/gi, 'कोमल लंबे बालों वाला')
      .replace(/Minute/gi, 'अतिसूक्ष्म')
      .replace(/Truncate/gi, 'सपाट कटा हुआ')
      .replace(/Lacerate/gi, 'कटा-फटा');
  }

  return text;
}
