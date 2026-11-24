/**
 * Comprehensive Bilingual Translation Engine (I18N)
 * Implements complete Marathi (मराठी) and English (English) localization
 * with authentic forestry botanical term bank & Devanagari numerals
 */

import { Language, GrassSpecies, Palatability, LeafFeel } from '../types';

export const BOTANICAL_TERMS_MR: Record<string, string> = {
  'caryopsis': 'कॅरिऑप्सिस (गवताचा दाणा / बी)',
  'awn': 'शूक / कुसळ (बियावरील टोकदार काटा)',
  'awns': 'शूक / कुसळे (बियावरील टोकदार काटे)',
  'geniculate awn': 'कोपरा असलेले कुसळ (वाकलेला काटा)',
  'lemma': 'लेम्मा (बियाण्याचे आतील आवरण)',
  'palea': 'पेलिया (बियाण्यावरील आतील नाजूक पापुद्रा)',
  'glume': 'ग्ल्यूम (बियाण्याचे बाहेरील टरफल)',
  'glumes': 'ग्ल्यूम्स (बियाण्याची बाहेरील टरफले)',
  'spikelet': 'स्पाइकलेट (फुलाची छोटी लोंबी)',
  'spikelets': 'स्पाइकलेट्स (फुलांच्या छोट्या लोंब्या)',
  'raceme': 'रेसिम (साखळीसारखा तुरा / सोंडेसारखी लोंबी)',
  'racemes': 'रेसेम्स (साखळीसारखे तुरे / सोंडेसारख्या लोंब्या)',
  'panicle': 'पॅनिकल (फांद्यांचा पसरलेला तुरा)',
  'panicles': 'पॅनिकल्स (फांद्यांचे पसरलेले तुरे)',
  'culm': 'कल्म (गवताचे खोड / मुख्य काडी)',
  'culms': 'कल्म्स (गवताचे खोड / मुख्य काड्या)',
  'ligule': 'लॅग्युल (पात्याच्या बेचक्यातील पडदा किंवा लव)',
  'auricle': 'ऑरिकल (पानाच्या बुडाशी खोडाला पकडणारे कान)',
  'collar': 'कॉलर (पाते व खोड जोडणारा बाहेरचा पट्टा)',
  'callus': 'कॅलस (बियाण्याच्या तळाचा टोकदार भाग)',
  'involucre': 'काटेरी वेष्टन (बियाभोवतीचे काटेरी आवरण)',
  'bur': 'काटेरी गोंडा (कपड्याला चिकटणारे बी)',
  'rugose': 'सुरकुत्या असलेले (खडबडीत)',
  'hispid': 'कडक केसाळ',
  'silky hairs': 'मऊ रेशमी केस',
  'silky': 'रेशमी मऊ',
  'bristle': 'कडक टोकदार केस',
  'bristles': 'कडक टोकदार केस',
  'plano-convex': 'एका बाजूने सपाट व दुसरीकडून फुगीर',
  'ellipsoid': 'अंडाकृती लांबट गोल',
  'oblong': 'लांबट आकाराचे',
  'ovate': 'अंड्याच्या आकाराचे',
  'lanceolate': 'भाल्याच्या पात्यासारखे टोकदार',
  'subglobose': 'जवळपास गोलाकार',
  'globose': 'पूर्ण गोलाकार',
  'dorsally compressed': 'पाठीकडून चपटे दाबलेले',
  'laterally compressed': 'दोन्ही बाजूंनी चपटे दाबलेले',
  'compressed': 'चपटे दाबलेले',
  'awnless': 'कुसळ नसलेले (बिनकुसळी)',
  'sterile': 'बी न धरणारे (निर्बीज)',
  'fertile': 'बी धरणारे (सबीज)',
  'hybrid': 'संकरित जात',
  'gregarious flowering': 'संपूर्ण क्षेत्रात एकाच वेळी फुलोरा येणे',
  'propagated vegetatively': 'मुळांपासून किंवा काड्यांपासून नवीन रोप तयार होणे',
  'perennial': 'बहुवार्षिक (अनेक वर्षे टिकणारे)',
  'annual': 'एकवार्षिक (एका हंगामापुरते)',
  'tussock': 'दाट झुबका / ठोंब',
  'tufted': 'झुबकेदार वाढणारे',
  'stoloniferous': 'जमिनीवर पसरणारी आडवी फांदी असलेले (स्टोलॉन)',
  'rhizomatous': 'जमिनीखाली कंद/गाठ असलेले (रायझोम)'
};

// Convert English numerals to Marathi Devanagari numerals
export function toMarathiNumerals(input: string | number): string {
  const str = String(input);
  const marathiDigits: Record<string, string> = {
    '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
    '5': '५', '6': '६', '7': '७', '8': '८', '9': '९'
  };
  return str.replace(/[0-9]/g, (d) => marathiDigits[d] || d);
}

// Deep localization for seed morphology & botanical descriptions
export function translateSeedDescription(text: string, lang: Language): string {
  if (!text || lang === 'en') return text;

  let out = text;

  // Measurement units
  out = out.replace(/\bmm\b/gi, 'मिमी');
  out = out.replace(/\bcm\b/gi, 'सेमी');
  out = out.replace(/\bm\b/gi, 'मीटर');
  out = out.replace(/\bkg\b/gi, 'किलो');
  out = out.replace(/\bg\b/gi, 'ग्रॅम');

  // Month ranges
  out = out.replace(/August to December/gi, 'ऑगस्ट ते डिसेंबर');
  out = out.replace(/September to January/gi, 'सप्टेंबर ते जानेवारी');
  out = out.replace(/October to December/gi, 'ऑक्टोबर ते डिसेंबर');
  out = out.replace(/November to January/gi, 'नोव्हेंबर ते जानेवारी');
  out = out.replace(/July to October/gi, 'जुलै ते ऑक्टोबर');
  out = out.replace(/August to October/gi, 'ऑगस्ट ते ऑक्टोबर');
  out = out.replace(/September to November/gi, 'सप्टेंबर ते नोव्हेंबर');
  out = out.replace(/Throughout the year/gi, 'वर्षभर');

  // Botanical terminology mapping
  out = out.replace(/Oblong-ellipsoid caryopsis/gi, 'लंबवट-लंबगोलाकार बीजकण');
  out = out.replace(/Oblong-ellipsoid/gi, 'लंबवट-लंबगोलाकार');
  out = out.replace(/dorsally compressed/gi, 'पाठीकडून दाबलेले');
  out = out.replace(/laterally compressed/gi, 'बाजूंनी दाबलेले');
  out = out.replace(/geniculate awn/gi, 'कोपरा असलेला शूक');
  out = out.replace(/twisted geniculate awn/gi, 'वळणदार कोपरा असलेला शूक');
  out = out.replace(/slender twisted geniculate awn/gi, 'बारीक वळणदार कोपरा असलेला शूक');
  out = out.replace(/Awn hygroscopic/gi, 'शूक दमट हवेत पीळ घेणारा');
  out = out.replace(/seeds easily adhere to animal coats/gi, 'बियाणे प्राण्यांच्या अंगाला सहज चिकटते');
  out = out.replace(/bearing a slender twisted geniculate awn/gi, 'लेम्मापासून निघणारा बारीक वळणदार कोपरा असलेला शूक');
  out = out.replace(/from the lemma/gi, 'लेम्मापासून');
  out = out.replace(/light amber to reddish-brown/gi, 'फिकट पिवळसर ते लालसर-तपकिरी');
  out = out.replace(/1,000 seed weight/gi, '१,००० बियांचे वजन');
  out = out.replace(/approx\.?/gi, 'अंदाजे');
  out = out.replace(/harvest/gi, 'काढणी काळ');
  out = out.replace(/\bseeds per kg\b/gi, 'बिया प्रति किलो');
  out = out.replace(/\bseeds per gram\b/gi, 'बिया प्रति ग्रॅम');
  out = out.replace(/\bgermination\b/gi, 'उगवण क्षमता');
  out = out.replace(/\bcaryopsis\b/gi, 'गवताचा बीजकण');
  out = out.replace(/\bseed rate\b/gi, 'बियाणे प्रमाण');
  out = out.replace(/\bcollected in\b/gi, 'संकलन काळ:');

  // Convert English numbers to Devanagari numerals
  out = out.replace(/\d+(\.\d+)?/g, (match) => toMarathiNumerals(match));

  return out;
}

export const I18N_STRINGS = {
  mr: {
    appTitle: 'Pench Flora & Grassland Field Atlas',
    appSubtitle: 'नागपूर पेंच व्याघ्र प्रकल्प — गवत, वनवृक्ष, वनौषधी व द्विदल वनस्पती क्षेत्रीय कोश',
    compiledBy: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    contact: 'govind.mendhe@gmail.com',
    online: 'ऑनलाईन',
    offline: 'ऑफलाईन',
    downloadBtn: 'संपूर्ण ऑफलाईन वनस्पती संच जतन करा',
    downloadDesc: 'सर्व प्रजाती नोंदी, प्रमाणित छायाचित्रे व ओळख की इंटरनेटविना उपलब्ध ठेवा',
    seedLabel: 'बीज आकारशास्त्र व रचना',
    scientificName: 'शास्त्रीय नाव',
    family: 'वनस्पती कुल',
    forageQuality: 'चारा गुणवत्ता प्रत',
    season: 'फुलोरा व फलधारणा काळ',
    leafTexture: 'पर्णस्पर्श व पोत',
    search: 'प्रजाती शोधा (उदा. मारवेल, साग, Dichanthium)...',
    filter: 'वर्गीकरण',
    allSpecies: 'सर्व प्रजाती',
    sopTitle: 'बीज संकलन मार्गदर्शक',
    meadowSopTitle: 'कुरण परिसंस्था व्यवस्थापन',
    toughIdTitle: 'द्विभाजक क्षेत्रीय ओळख की',
    partsTitle: 'गवत अवयव व शरीररचना',
    languageLabel: 'भाषा',
    marathi: 'मराठी',
    english: 'English',
    noResults: 'जुळणारी प्रजाती आढळली नाही',
    noResultsHint: 'वेगळे नाव शोधा किंवा वर्गीकरण गाळणी रीसेट करा.',
    loading: 'माहिती संकलित होत आहे...',
    allFilter: 'सर्व',
    excellentFilter: 'उच्च प्रतीचा चारा',
    moderateFilter: 'मध्यम चारा',
    lowFilter: 'कमी / अखाद्य',
    seasonFilter: 'ऋतुचक्र',
    backToList: 'यादीकडे परत',
    shareViaWhatsApp: 'क्षेत्रीय नोंद शेअर करा',
    copied: 'क्लिपबोर्डवर जतन झाले',
    markComplete: 'पूर्ण नोंदवा',
    step: 'टप्पा',
    zoomFull: 'पूर्ण आकारात पहा',
    offlinePackageReady: 'ऑफलाईन वनस्पती संच सज्ज',
    diagnosticFeatures: 'प्रमुख निदान लक्षणे',
    growthHabit: 'वृद्धी स्वरूप व उंची',
    habitat: 'नैसर्गिक अधिवास',
    distribution: 'नागपूर पेंच व महाराष्ट्रातील वितरण',
    nutritiveValue: 'पोषणमूल्य व चारा उपयुक्तता',
    ecologicalRole: 'परिसंस्था व संवर्धन भूमिका',
    close: 'बंद करा'
  },
  en: {
    appTitle: 'Pench Flora & Grassland Field Atlas',
    appSubtitle: 'Nagpur Pench Tiger Reserve — Native Grasses, Forest Trees, Medicinals & Wildlife Flora',
    compiledBy: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    contact: 'govind.mendhe@gmail.com',
    online: 'Online',
    offline: 'Offline',
    downloadBtn: 'Save Complete Offline Field Atlas',
    downloadDesc: 'Store all species guides, verified photographs & field keys for zero-network use',
    seedLabel: 'Seed Morphology & Diagnostics',
    scientificName: 'Scientific Name',
    family: 'Family',
    forageQuality: 'Forage Grade',
    season: 'Phenology',
    leafTexture: 'Foliar Surface',
    search: 'Search taxa (e.g., Marvel, Teak, Dichanthium)...',
    filter: 'Filter',
    allSpecies: 'All Taxa',
    sopTitle: 'Seed Collection Guide',
    meadowSopTitle: 'Grassland Ecology Guide',
    toughIdTitle: 'Field Identification Key',
    partsTitle: 'Grass Morphology & Diagnostic Anatomy',
    languageLabel: 'Language',
    marathi: 'मराठी',
    english: 'English',
    noResults: 'No matching taxa found',
    noResultsHint: 'Try a scientific or vernacular name, or clear active filters.',
    loading: 'Loading...',
    allFilter: 'All',
    excellentFilter: 'High Palatability',
    moderateFilter: 'Moderate Forage',
    lowFilter: 'Low / Non-palatable',
    seasonFilter: 'Season',
    backToList: 'Back to Directory',
    shareViaWhatsApp: 'Share Field Note',
    copied: 'Copied to clipboard',
    markComplete: 'Mark Complete',
    step: 'Step',
    zoomFull: 'Inspect Fullscreen',
    offlinePackageReady: 'Offline Atlas Ready',
    diagnosticFeatures: 'Key Diagnostic Characters',
    growthHabit: 'Habit & Stature',
    habitat: 'Habitat & Edaphic Niche',
    distribution: 'Nagpur Pench & Maharashtra Distribution',
    nutritiveValue: 'Nutritive Profile & Utilization',
    ecologicalRole: 'Ecological & Conservation Significance',
    close: 'Close'
  }
};

export function tr(key: keyof typeof I18N_STRINGS.mr, lang: Language): string {
  const chosenLang = lang === 'en' ? 'en' : 'mr';
  return I18N_STRINGS[chosenLang][key] || I18N_STRINGS.mr[key] || String(key);
}

// Forage color coding matching user spec
export function getForageAccentColor(palatability: Palatability): string {
  switch (palatability) {
    case 'High':
      return '#66BB6A'; // Leaf green
    case 'Medium':
      return '#FFB300'; // Mustard / amber
    case 'Low':
    case 'Non-palatable':
    case 'Toxic':
    default:
      return '#8D6E63'; // Dusty brown
  }
}

export function getForageBadgeClass(palatability: Palatability): string {
  switch (palatability) {
    case 'High':
      return 'bg-emerald-100 text-emerald-900 border border-emerald-300';
    case 'Medium':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    case 'Low':
    case 'Non-palatable':
    case 'Toxic':
    default:
      return 'bg-stone-200 text-stone-800 border border-stone-300';
  }
}
